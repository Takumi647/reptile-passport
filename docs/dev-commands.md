# Development Commands

This is the quick command reference for starting, stopping, restarting, and checking the Reptile Passport local app.

## Project Path

WSL:

```bash
cd /mnt/d/reptile-passport
```

Windows PowerShell:

```powershell
cd D:\reptile-passport
```

## Install Dependencies

Use this after cloning the project, changing branches, or changing dependencies.

```bash
corepack pnpm install
```

If `pnpm` works directly in your terminal, this is also fine:

```bash
pnpm install
```

If `pnpm` is not found, enable Corepack first:

```bash
corepack enable
corepack prepare pnpm@10.12.1 --activate
```

## Start Development Server

```bash
pnpm dev
```

Default URL:

```text
http://localhost:3000
```

## Restart Development Server

If you can still see the terminal running `pnpm dev`, stop it with:

```text
Ctrl + C
```

Then start it again:

```bash
pnpm dev
```

## Restart When Port 3000 Is Already Running

Use this when `localhost:3000` is already occupied and you cannot find the terminal that started it.

### WSL / Linux

Check what is using port 3000:

```bash
lsof -i :3000
```

Stop the process using port 3000:

```bash
lsof -ti:3000 | xargs -r kill
```

If it does not stop, force stop it:

```bash
lsof -ti:3000 | xargs -r kill -9
```

Start the app again:

```bash
pnpm dev
```

Alternative if `lsof` is not installed:

```bash
fuser -k 3000/tcp
pnpm dev
```

### Windows PowerShell

Check what is using port 3000:

```powershell
Get-NetTCPConnection -LocalPort 3000 | Select-Object LocalAddress,LocalPort,State,OwningProcess
```

Stop the process using port 3000:

```powershell
Get-NetTCPConnection -LocalPort 3000 |
  Select-Object -ExpandProperty OwningProcess -Unique |
  ForEach-Object { Stop-Process -Id $_ -Force }
```

Start the app again:

```powershell
pnpm dev
```

## Run On Another Port

Use this when port 3000 is busy and you do not want to stop the existing process.

```bash
pnpm dev -- -p 3001
```

Then open:

```text
http://localhost:3001
```

## Build For Production

```bash
pnpm build
```

## Start Production Build Locally

Run this only after `pnpm build`.

```bash
pnpm start
```

## Lint

```bash
pnpm lint
```

## Run Tests

Run the full test suite once:

```bash
pnpm test
```

Run tests in watch mode while developing:

```bash
pnpm test:watch
```

## Clear Next.js Local Cache

Use this if the dev server behaves strangely after dependency or config changes.

WSL / Linux:

```bash
rm -rf .next
pnpm dev
```

Windows PowerShell:

```powershell
Remove-Item -Recurse -Force .next
pnpm dev
```

## Common Fixes

### Failed To Load SWC Binary In WSL

Run:

```bash
corepack pnpm install
```

This project has `pnpm-workspace.yaml` configured so pnpm installs both Windows and Linux x64 native optional dependencies. That lets the same project folder work from Windows and WSL.

### Port 3000 Is Busy

Either stop the existing process:

```bash
lsof -ti:3000 | xargs -r kill
pnpm dev
```

Or use another port:

```bash
pnpm dev -- -p 3001
```
