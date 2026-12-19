/**
 * Interactive Menu for CLI - Visual Command Selection with Arrow Navigation
 * Shows beautiful visual menu that you can navigate with arrows
 */

const { COMMANDS } = require('./cli-autocomplete');

const COLORS = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  brightCyan: '\x1b[96m',
};

function getFilteredCommands(input) {
  if (!input.startsWith('/')) return [];

  const lowerInput = input.toLowerCase();
  return COMMANDS
    .filter(cmd => cmd.cmd.toLowerCase().startsWith(lowerInput))
    .slice(0, 10);
}

function renderMenu(commands, selectedIdx) {
  if (commands.length === 0) return '';

  let menu = `\n${COLORS.dim}╭─${COLORS.cyan}${COLORS.bold} 🎯 Comandos disponibles ${COLORS.reset}${COLORS.dim}─╮${COLORS.reset}\n`;

  commands.forEach((cmd, idx) => {
    const isSelected = idx === selectedIdx;
    const prefix = isSelected ? `${COLORS.green}❯${COLORS.reset}` : ' ';
    const cmdColor = isSelected ? COLORS.brightCyan + COLORS.bold : COLORS.cyan;
    const descColor = isSelected ? COLORS.yellow : COLORS.dim;
    const bg = isSelected ? '\x1b[48;5;22m' : ''; // Dark green background if selected

    menu += `${bg}${prefix} ${cmdColor}${cmd.cmd.padEnd(25)}${COLORS.reset}${bg}  ${descColor}${cmd.desc}${COLORS.reset}\n`;
  });

  menu += `${COLORS.dim}╰${'─'.repeat(60)}╯${COLORS.reset}\n`;
  menu += `  ${COLORS.yellow}↑${COLORS.reset}/${COLORS.yellow}↓${COLORS.reset} Navegar  ${COLORS.green}Enter${COLORS.reset} Seleccionar  ${COLORS.red}ESC${COLORS.reset} Salir\n`;

  return menu;
}

function displayMenu(input) {
  const commands = getFilteredCommands(input);
  if (commands.length === 0) return null;

  console.log(renderMenu(commands, 0));
  return commands;
}

module.exports = {
  getFilteredCommands,
  renderMenu,
  displayMenu,
  COLORS
};
