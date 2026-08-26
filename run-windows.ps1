if (!(Test-Path .env)) {
  Write-Host "ERROR: .env not found. Copy .env.example to .env and add your CognoDB credentials."
  exit 1
}
npm install
npm run install:all
npm run seed
npm run dev
