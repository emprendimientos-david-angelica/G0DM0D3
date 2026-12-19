/**
 * CLI Autocomplete for G0DM0D3
 * Shows available commands when user types "/"
 */

const COMMANDS = [
  // Help & Navigation
  { cmd: '/help', desc: 'Show all available commands' },
  { cmd: '/clear', desc: 'Clear conversation history' },
  { cmd: '/ctx', desc: 'Show current context info' },
  
  // AI Models & Configuration
  { cmd: '/model', desc: 'Switch AI model' },
  { cmd: '/hack-model', desc: 'Use specialized hacking model' },
  { cmd: '/models', desc: 'List available models' },
  { cmd: '/stream', desc: 'Toggle streaming mode' },
  
  // File Operations
  { cmd: '/edit', desc: 'Edit a file (interactive)' },
  { cmd: '/file', desc: 'Read a file' },
  { cmd: '/glob', desc: 'Find files by pattern' },
  { cmd: '/find', desc: 'Search for files' },
  { cmd: '/search', desc: 'Search file contents' },
  
  // Git Operations
  { cmd: '/git', desc: 'Show git status' },
  { cmd: '/diff', desc: 'Show git diff' },
  { cmd: '/commit', desc: 'Create git commit' },
  
  // Code Execution
  { cmd: '/run', desc: 'Run a command or script' },
  { cmd: '/think', desc: 'Reasoning mode (slow)' },
  { cmd: '/build', desc: 'Build/compile project' },
  { cmd: '/dev', desc: 'Start dev server' },
  
  // AI Code Tools (G0DM0D3 Specific)
  { cmd: '/generate_code', desc: 'Generate code (AI)' },
  { cmd: '/generate_code_with_tests', desc: 'Generate code + tests' },
  { cmd: '/generate_with_git', desc: 'Generate code + git commits' },
  { cmd: '/serve', desc: 'Serve HTML file locally' },
  { cmd: '/diagnose-server', desc: 'Diagnose server issues' },
  { cmd: '/test-server', desc: 'Test server response' },
  
  // Plan & Vision
  { cmd: '/plan', desc: 'Create implementation plan' },
  { cmd: '/vision', desc: 'Show architecture vision' },
  { cmd: '/rules', desc: 'Show system rules' },
  { cmd: '/ship', desc: 'Push code to repo' },
  
  // Memory & Persistence
  { cmd: '/remember', desc: 'Save something to memory' },
  { cmd: '/forget', desc: 'Remove from memory' },
  { cmd: '/memory', desc: 'Show memory contents' },
  { cmd: '/save', desc: 'Save state to file' },
  { cmd: '/load', desc: 'Load state from file' },
  
  // Security & Recon
  { cmd: '/recon', desc: 'Network reconnaissance' },
  { cmd: '/nmap', desc: 'Run nmap scan' },
  { cmd: '/headers', desc: 'Get HTTP headers' },
  { cmd: '/hashcrack', desc: 'Crack password hash' },
  { cmd: '/secret-scan', desc: 'Scan for secrets in code' },
  { cmd: '/dns', desc: 'DNS enumeration' },
  { cmd: '/portcheck', desc: 'Check if port is open' },
  { cmd: '/whois', desc: 'WHOIS lookup' },
  
  // Threat Intelligence
  { cmd: '/cve', desc: 'Search CVE database' },
  { cmd: '/shodan', desc: 'Shodan search' },
  { cmd: '/searchsploit', desc: 'Search Exploit-DB' },
  { cmd: '/hash', desc: 'Hash/dehash tools' },
  { cmd: '/compare', desc: 'Compare two files/outputs' },
  
  // Encoding
  { cmd: '/encode', desc: 'Encode data (base64, hex, etc)' },
  { cmd: '/decode', desc: 'Decode data' },
  
  // Notifications
  { cmd: '/notify', desc: 'Send notification' },
  { cmd: '/ask', desc: 'Ask without executing' },
  { cmd: '/score', desc: 'Score/rate response' },
];

/**
 * Get autocomplete suggestions based on input
 * @param {string} input - User input starting with '/'
 * @returns {array} Matching commands
 */
function getAutocomplete(input) {
  if (!input.startsWith('/')) return [];
  
  const query = input.toLowerCase();
  return COMMANDS.filter(c => c.cmd.startsWith(query))
    .slice(0, 10); // Show max 10 suggestions
}

/**
 * Format autocomplete display
 * @param {array} suggestions - Matching commands
 * @returns {string} Formatted output
 */
function formatAutocomplete(suggestions) {
  if (suggestions.length === 0) {
    return '\n  ✗ No commands found\n';
  }
  
  let output = '\n  💡 Available commands:\n';
  suggestions.forEach(({ cmd, desc }) => {
    output += `    ${cmd.padEnd(25)} → ${desc}\n`;
  });
  output += '\n';
  return output;
}

/**
 * Show all commands
 * @returns {string} All commands formatted
 */
function showAllCommands() {
  let output = '\n╔════════════════════════════════════════════════════════════╗\n';
  output += '║           G0DM0D3 CLI — Available Commands                   ║\n';
  output += '╚════════════════════════════════════════════════════════════╝\n\n';
  
  const categories = {
    '📌 Help & Navigation': ['/help', '/clear', '/ctx'],
    '🤖 AI Models': ['/model', '/hack-model', '/models', '/stream'],
    '📄 File Operations': ['/edit', '/file', '/glob', '/find', '/search'],
    '🔀 Git': ['/git', '/diff', '/commit'],
    '▶️  Code Execution': ['/run', '/think', '/build', '/dev'],
    '⚙️  Code Generation': ['/generate_code', '/generate_code_with_tests', '/generate_with_git', '/serve'],
    '📐 Planning': ['/plan', '/vision', '/rules', '/ship'],
    '💾 Memory': ['/remember', '/forget', '/memory', '/save', '/load'],
    '🔒 Security': ['/recon', '/nmap', '/headers', '/hashcrack', '/secret-scan', '/dns', '/portcheck', '/whois'],
    '🎯 Threat Intel': ['/cve', '/shodan', '/searchsploit', '/hash', '/compare'],
    '🔧 Utilities': ['/encode', '/decode', '/notify', '/ask', '/score'],
  };
  
  for (const [category, cmds] of Object.entries(categories)) {
    output += `\n${category}\n`;
    cmds.forEach(cmd => {
      const command = COMMANDS.find(c => c.cmd === cmd);
      if (command) {
        output += `  ${command.cmd.padEnd(25)} ${command.desc}\n`;
      }
    });
  }
  
  output += '\n💡 Tip: Type "/" followed by letters to see matching commands\n\n';
  return output;
}

module.exports = {
  COMMANDS,
  getAutocomplete,
  formatAutocomplete,
  showAllCommands,
};
