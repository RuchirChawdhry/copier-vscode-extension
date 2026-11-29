param([string]$Path, [string]$RightClick)

$window = Get-Process -Name Code |
    Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*Extension Development Host*' } |
    Select-Object -First 1

if (-not $window) { throw 'VS Code Extension Development Host window not found.' }

if ($RightClick) {
    winapp ui click $RightClick -w $window.MainWindowHandle --right --json
} else {
    winapp ui screenshot -w $window.MainWindowHandle --capture-screen --output $Path --json
}
exit $LASTEXITCODE
