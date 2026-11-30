[CmdletBinding()]
param(
    [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9-]*$')]
    [string]$Owner = 'Ahmar765',
    [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9._-]*$')]
    [string]$Repository = 'aibitspace-marketing',
    [switch]$ValidateOnly
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repositoryRoot

function Invoke-GitChecked {
    param([string[]]$GitArguments)
    & git -c "safe.directory=$repositoryRoot" @GitArguments
    if ($LASTEXITCODE -ne 0) { throw "Git failed: $($GitArguments -join ' ')" }
}

$requiredFiles = @('README.md', 'package.json', 'package-lock.json', '.github/workflows/ci.yml', 'docs/DEPLOYMENT.md', 'docs/screenshots/hero-desktop.png', 'docs/screenshots/hero-mobile.png', 'docs/screenshots/work-desktop.png', 'docs/screenshots/strategy-desktop.png', 'docs/screenshots/strategy-mobile.png', 'docs/screenshots/contact-desktop.png')
foreach ($file in $requiredFiles) {
    if (-not (Test-Path -LiteralPath $file)) { throw "Missing prepared repository file: $file" }
}
if ($ValidateOnly) {
    Write-Host 'PASS: repository source, CI, documentation, and six screenshots are ready. No Git writes or network requests made.'
    return
}
if (-not (Test-Path -LiteralPath '.git')) {
    Invoke-GitChecked -GitArguments @('init', '-b', 'main')
}
$branch = Invoke-GitChecked -GitArguments @('branch', '--show-current')
if ($branch -ne 'main') { throw 'Switch to the prepared main branch before publishing.' }
$head = & git -c "safe.directory=$repositoryRoot" rev-parse --verify --quiet HEAD
if ($LASTEXITCODE -ne 0) {
    Invoke-GitChecked -GitArguments @('add', '--', '.editorconfig', '.env.example', '.gitattributes', '.github', '.gitignore', 'ASSETS.md', 'CONTRIBUTING.md', 'README.md', 'SECURITY.md', 'docs', 'index.html', 'jsconfig.json', 'package-lock.json', 'package.json', 'public', 'scripts', 'src', 'vite.config.js')
    Invoke-GitChecked -GitArguments @('diff', '--cached', '--check')
    Invoke-GitChecked -GitArguments @('commit', '-m', 'Launch AibitSpace website with screenshot gallery, documentation, and CI')
}
$changes = Invoke-GitChecked -GitArguments @('status', '--porcelain')
if ($changes) { throw 'Commit or set aside local changes before publishing.' }

# Read the existing Windows Git Credential Manager login into memory. The token
# is never written to a file, printed, or added to the Git remote URL.
$start = New-Object System.Diagnostics.ProcessStartInfo
$start.FileName = 'git'
$start.Arguments = '-c "safe.directory=' + $repositoryRoot + '" credential fill'
$start.UseShellExecute = $false
$start.CreateNoWindow = $true
$start.RedirectStandardInput = $true
$start.RedirectStandardOutput = $true
$start.RedirectStandardError = $true
$start.EnvironmentVariables['GIT_TERMINAL_PROMPT'] = '0'
$start.EnvironmentVariables['GCM_INTERACTIVE'] = 'never'
$process = New-Object System.Diagnostics.Process
$process.StartInfo = $start
[void]$process.Start()
$process.StandardInput.Write("protocol=https`nhost=github.com`nusername=$Owner`n`n")
$process.StandardInput.Close()
$credentialText = $process.StandardOutput.ReadToEnd()
$credentialError = $process.StandardError.ReadToEnd()
$process.WaitForExit()
if ($process.ExitCode -ne 0) {
    throw "Could not read the existing GitHub login. In a normal PowerShell window run: git credential-manager github login --username $Owner --browser"
}
$token = ($credentialText -split "`n" | Where-Object { $_ -like 'password=*' } | Select-Object -First 1) -replace '^password=', ''
$credentialText = $null
if (-not $token) { throw 'Git Credential Manager did not return a GitHub credential.' }

$headers = @{
    Authorization = "Bearer $($token.Trim())"
    Accept = 'application/vnd.github+json'
    'X-GitHub-Api-Version' = '2022-11-28'
    'User-Agent' = 'AibitSpace-Repository-Publisher'
}
try {
    $user = Invoke-RestMethod -Uri 'https://api.github.com/user' -Headers $headers
    if ($user.login -ne $Owner) { throw "Expected $Owner credentials, but GitHub authenticated $($user.login)." }
    $api = "https://api.github.com/repos/$Owner/$Repository"
    $repo = $null
    try { $repo = Invoke-RestMethod -Uri $api -Headers $headers }
    catch {
        if ([int]$_.Exception.Response.StatusCode -ne 404) { throw }
    }
    if (-not $repo) {
        $body = @{
            name = $Repository
            description = 'A cinematic React marketing agency website with responsive motion, campaign stories, strategy finder, and a PHP contact endpoint. Includes desktop and mobile screenshots.'
            private = $false
            has_issues = $true
            has_wiki = $false
            auto_init = $false
        } | ConvertTo-Json
        $repo = Invoke-RestMethod -Method Post -Uri 'https://api.github.com/user/repos' -Headers $headers -ContentType 'application/json' -Body $body
        Write-Host "Created public repository: $($repo.html_url)"
    }
    if ($repo.private) { throw 'An existing repository with this name is private. Its visibility has been left unchanged.' }
    $remote = "https://github.com/$Owner/$Repository.git"
    $existingRemote = Invoke-GitChecked -GitArguments @('remote')
    if ($existingRemote -contains 'origin') {
        $origin = Invoke-GitChecked -GitArguments @('remote', 'get-url', 'origin')
        if ($origin -ne $remote) { throw "The origin remote already points to $origin. It has been left unchanged." }
    } else {
        Invoke-GitChecked -GitArguments @('remote', 'add', 'origin', $remote)
    }
    Invoke-GitChecked -GitArguments @('-c', "credential.username=$Owner", 'push', '--set-upstream', 'origin', 'main')
    $topics = @{ names = @('react', 'vite', 'marketing-agency', 'responsive-design', 'css-animations', 'php', 'website', 'portfolio') } | ConvertTo-Json
    [void](Invoke-RestMethod -Method Put -Uri "$api/topics" -Headers $headers -ContentType 'application/json' -Body $topics)
    $localCommit = Invoke-GitChecked -GitArguments @('rev-parse', 'HEAD')
    $remoteCommit = Invoke-RestMethod -Uri "$api/git/ref/heads/main" -Headers $headers
    if ($remoteCommit.object.sha -ne $localCommit) { throw 'The remote commit did not match the local commit.' }
    Write-Host "Published and verified: $($repo.html_url)"
} finally {
    $headers.Clear()
    $token = $null
    $credentialError = $null
    $process.Dispose()
}
