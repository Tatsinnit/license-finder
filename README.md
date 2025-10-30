# License Finder CLI

A simple and powerful CLI tool to analyze npm package dependencies and find their license types. Perfect for auditing your project's license compliance and understanding the licensing landscape of your dependencies.

## 🚀 Features

- **Comprehensive Analysis**: Analyze production, development, and peer dependencies
- **Multiple Output Formats**: Table, JSON, and CSV output formats
- **License Color Coding**: Visual indicators for different license types
- **Detailed Information**: Optional verbose mode with homepage and repository links
- **License Summary**: Get an overview of all licenses used in your project
- **Caching**: Built-in caching to avoid redundant API calls
- **Error Handling**: Graceful handling of missing or invalid packages

## 📦 Installation

### Global Installation
```bash
npm install -g license-finder-cli
```

### Local Installation
```bash
npm install license-finder-cli
```

### From Source
```bash
git clone <repository-url>
cd license-finder
npm install
npm link
```

## 🎯 Usage

### Basic Usage
```bash
# Analyze current directory's package.json
license-finder

# Analyze specific package.json file
license-finder /path/to/package.json

# Use the analyze command (same as above)
license-finder analyze
license-finder analyze --path /path/to/package.json
```

### Command Options

#### Main Command
```bash
license-finder [path] [options]
```

#### Analyze Command
```bash
license-finder analyze [options]
```

### Available Options

| Option | Description | Default |
|--------|-------------|---------|
| `-p, --path <path>` | Path to package.json file | `./package.json` |
| `--no-prod` | Exclude production dependencies | Include production deps |
| `--no-dev` | Exclude development dependencies | Include dev deps |
| `--peer` | Include peer dependencies | Exclude peer deps |
| `-f, --format <format>` | Output format: table, json, csv | `table` |
| `-v, --verbose` | Show additional information (homepage, repository) | `false` |
| `-s, --summary` | Show license summary statistics | `false` |
| `-h, --help` | Display help information | - |
| `--version` | Show version number | - |

## 📋 Examples

### Basic Analysis
```bash
license-finder
```
Output:
```
Analyzing 25 dependencies...
┌────────────────────────────────┬───────────────┬────────────────────┬───────────────┐
│ Package                        │ Version       │ License            │ Type          │
├────────────────────────────────┼───────────────┼────────────────────┼───────────────┤
│ express                        │ 4.18.2        │ MIT                │ production    │
│ lodash                         │ 4.17.21       │ MIT                │ production    │
│ jest                           │ 29.7.0        │ MIT                │ development   │
└────────────────────────────────┴───────────────┴────────────────────┴───────────────┘
```

### Analysis with Summary
```bash
license-finder --summary
```

### Verbose Output
```bash
license-finder --verbose
```

### JSON Output
```bash
license-finder --format json
```
Output:
```json
[
  {
    "name": "express",
    "version": "4.18.2",
    "license": "MIT",
    "type": "production",
    "homepage": "http://expressjs.com/",
    "repository": "git+https://github.com/expressjs/express.git"
  }
]
```

### CSV Output
```bash
license-finder --format csv > licenses.csv
```

### Production Dependencies Only
```bash
license-finder --no-dev
```

### Development Dependencies Only
```bash
license-finder --no-prod
```

### Include Peer Dependencies
```bash
license-finder --peer
```

### Analyze Different Package.json
```bash
license-finder --path ../other-project/package.json
```

## 🎨 License Color Coding

The tool uses color coding to help you quickly identify license types:

- 🟢 **Green**: Permissive licenses (MIT, Apache-2.0, BSD-3-Clause, BSD-2-Clause, ISC)
- 🟡 **Yellow**: Copyleft licenses (GPL-3.0, GPL-2.0, LGPL-3.0, LGPL-2.1)
- 🔴 **Red**: Unknown licenses
- 🔵 **Cyan**: Other licenses

## 📊 Output Formats

### Table Format (Default)
Clean, readable table with color-coded licenses.

### JSON Format
Machine-readable JSON for integration with other tools:
```json
[
  {
    "name": "package-name",
    "version": "1.0.0",
    "license": "MIT",
    "type": "production",
    "homepage": "https://example.com",
    "repository": "git+https://github.com/user/repo.git"
  }
]
```

### CSV Format
Comma-separated values for spreadsheet analysis:
```csv
Package,Version,License,Type,Homepage,Repository
"express","4.18.2","MIT","production","http://expressjs.com/","git+https://github.com/expressjs/express.git"
```

## 🔧 Advanced Usage

### Combining Options
```bash
# Verbose analysis with summary, excluding dev dependencies
license-finder --no-dev --verbose --summary

# JSON output for production dependencies only
license-finder --no-dev --format json

# CSV export of all dependencies including peers
license-finder --peer --format csv > project-licenses.csv
```

### Piping and Redirection
```bash
# Save JSON output to file
license-finder --format json > licenses.json

# Count unique licenses
license-finder --format csv | tail -n +2 | cut -d',' -f3 | sort | uniq -c

# Filter for specific license types
license-finder --format json | jq '.[] | select(.license == "MIT")'
```

## 🤝 Integration Examples

### CI/CD Pipeline
```yaml
# GitHub Actions example
- name: Check Licenses
  run: |
    npm install -g license-finder-cli
    license-finder --format json > licenses.json
    # Add your license compliance checks here
```

### Package.json Scripts
```json
{
  "scripts": {
    "licenses": "license-finder",
    "licenses:prod": "license-finder --no-dev",
    "licenses:export": "license-finder --format csv > licenses.csv",
    "licenses:audit": "license-finder --summary"
  }
}
```

## ⚠️ Error Handling

The tool gracefully handles various error scenarios:

- **Missing package.json**: Clear error message with file path
- **Invalid JSON**: Parsing error details
- **Network issues**: Warning messages for packages that can't be fetched
- **Unknown packages**: Marked as "Unknown" in the output
- **Rate limiting**: Built-in caching reduces API calls

## 🛠️ Development

### Requirements
- Node.js >= 14.0.0
- npm or yarn

### Setup
```bash
git clone <repository-url>
cd license-finder
npm install
```

### Running Locally
```bash
node src/index.js
```

### Testing
```bash
npm test
```

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

- Create an issue on GitHub
- Check existing issues for solutions
- Review the documentation

## 🗺️ Roadmap

- [ ] Support for yarn.lock and package-lock.json analysis
- [ ] License compatibility checking
- [ ] Custom license categorization
- [ ] Plugin system for custom output formats
- [ ] Web dashboard interface
- [ ] Integration with popular license databases

---

**Happy license hunting! 🕵️‍♂️📄**