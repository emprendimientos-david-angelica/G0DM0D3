#!/usr/bin/env node
/**
 * G0DM0D3 Portable Wrapper
 * Works from ANY folder - detects current working directory
 */

const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const CWD = process.cwd();
const CLI_PATH = __dirname;

// Detectar si estamos en carpeta válida
function detectProjectType() {
  const files = fs.readdirSync(CWD);
  
  if (files.includes('package.json')) return 'node';
  if (files.includes('requirements.txt')) return 'python';
  if (files.includes('Cargo.toml')) return 'rust';
  if (files.includes('go.mod')) return 'go';
  if (files.includes('.git')) return 'git';
  
  return 'generic';
}

// Mostrar info del directorio actual
function showWorkingDir() {
  const projectType = detectProjectType();
  const dirName = path.basename(CWD);
  
  console.log(`\n📁 ${dirName}`);
  console.log(`📍 ${CWD}`);
  console.log(`🏷️  Tipo: ${projectType}`);
  console.log('');
}

// Pasar argumentos al CLI principal
const args = process.argv.slice(2);
const cliPath = path.join(CLI_PATH, 'g0d-cli.js');

try {
  showWorkingDir();
  
  // Si hay argumentos, pasarlos al CLI
  if (args.length > 0) {
    execSync(`node "${cliPath}" ${args.map(a => `"${a}"`).join(' ')}`, {
      stdio: 'inherit',
      cwd: CWD
    });
  } else {
    // Sin argumentos, inicia CLI interactivo
    execSync(`node "${cliPath}"`, {
      stdio: 'inherit',
      cwd: CWD
    });
  }
} catch (error) {
  process.exit(error.status || 1);
}
