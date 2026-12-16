$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
Add-Type -AssemblyName System.IO.Compression.FileSystem
$target = Join-Path (Get-Location) 'build'
New-Item -ItemType Directory -Force -Path $target | Out-Null
$file = Join-Path $target 'ZenTask-Windows.zip'
$archive = [System.IO.Compression.ZipFile]::Open("$file.tmp", 'Create')
function Add-PackageFile($source, $name) {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $archive, (Resolve-Path -LiteralPath $source).Path, "ZenTask/$name"
    ) | Out-Null
}
try {
    Add-PackageFile 'Iniciar ZenTask.cmd' 'Iniciar ZenTask.cmd'
    Add-PackageFile 'Parar ZenTask.cmd' 'Parar ZenTask.cmd'
    Add-PackageFile 'docker/LEIA-ME.txt' 'LEIA-ME.txt'
    Add-PackageFile 'LICENSE' 'LICENSE.txt'
    $files = git ls-files -- src public drizzle
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao listar arquivos do projeto' }
    $files += @('docker/init.mjs','docker/start.mjs','compose.yaml','Dockerfile','.dockerignore',
        'package.json','pnpm-lock.yaml','pnpm-workspace.yaml','next.config.ts','postcss.config.mjs','tsconfig.json')
    foreach ($path in $files) { Add-PackageFile $path "sistema/$path" }
} finally {
    $archive.Dispose()
}
Move-Item -LiteralPath "$file.tmp" -Destination $file -Force
Write-Output $file
