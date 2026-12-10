date
rm bundle.js
VER="$(tr -d '[:space:]' < VERSION)"
tsc && npx esbuild renderer.ts --bundle --format=iife --global-name=SM \
  --define:PORT_VERSION="\"$VER\"" --outfile=bundle.js
