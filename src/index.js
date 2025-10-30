#!/usr/bin/env node

const { program } = require('commander');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const Table = require('cli-table3');
const chalk = require('chalk');

class LicenseFinder {
  constructor() {
    this.packageCache = new Map();
  }

  /**
   * Read and parse package.json file
   * @param {string} packagePath - Path to package.json
   * @returns {Object} Parsed package.json content
   */
  readPackageJson(packagePath) {
    try {
      const fullPath = path.resolve(packagePath);
      const content = fs.readFileSync(fullPath, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      throw new Error(`Failed to read package.json: ${error.message}`);
    }
  }

  /**
   * Fetch package information from npm registry
   * @param {string} packageName - Name of the package
   * @returns {Object} Package information including license
   */
  async fetchPackageInfo(packageName) {
    if (this.packageCache.has(packageName)) {
      return this.packageCache.get(packageName);
    }

    try {
      const response = await axios.get(`https://registry.npmjs.org/${packageName}/latest`);
      const packageInfo = {
        name: packageName,
        version: response.data.version,
        license: this.extractLicense(response.data),
        homepage: response.data.homepage || '',
        repository: response.data.repository?.url || ''
      };
      
      this.packageCache.set(packageName, packageInfo);
      return packageInfo;
    } catch (error) {
      console.warn(chalk.yellow(`Warning: Could not fetch info for ${packageName}: ${error.message}`));
      return {
        name: packageName,
        version: 'Unknown',
        license: 'Unknown',
        homepage: '',
        repository: ''
      };
    }
  }

  /**
   * Extract license information from package data
   * @param {Object} packageData - Package data from npm registry
   * @returns {string} License string
   */
  extractLicense(packageData) {
    if (packageData.license) {
      if (typeof packageData.license === 'string') {
        return packageData.license;
      } else if (packageData.license.type) {
        return packageData.license.type;
      }
    }

    if (packageData.licenses && Array.isArray(packageData.licenses)) {
      return packageData.licenses.map(l => l.type || l).join(', ');
    }

    return 'Unknown';
  }

  /**
   * Analyze dependencies and return license information
   * @param {string} packagePath - Path to package.json
   * @param {Object} options - Analysis options
   * @returns {Array} Array of dependency license information
   */
  async analyzeDependencies(packagePath, options = {}) {
    const packageJson = this.readPackageJson(packagePath);
    const dependencies = [];

    // Collect dependencies based on options
    if (options.prod !== false && packageJson.dependencies) {
      Object.keys(packageJson.dependencies).forEach(dep => {
        dependencies.push({ name: dep, type: 'production' });
      });
    }

    if (options.dev !== false && packageJson.devDependencies) {
      Object.keys(packageJson.devDependencies).forEach(dep => {
        dependencies.push({ name: dep, type: 'development' });
      });
    }

    if (options.peer && packageJson.peerDependencies) {
      Object.keys(packageJson.peerDependencies).forEach(dep => {
        dependencies.push({ name: dep, type: 'peer' });
      });
    }

    // Fetch license information for all dependencies
    console.log(chalk.blue(`Analyzing ${dependencies.length} dependencies...`));
    const licenseInfo = [];

    for (const dep of dependencies) {
      process.stdout.write(chalk.gray(`Fetching ${dep.name}...\\r`));
      const info = await this.fetchPackageInfo(dep.name);
      licenseInfo.push({
        ...info,
        type: dep.type
      });
    }

    process.stdout.write('\\n');
    return licenseInfo;
  }

  /**
   * Format output as table
   * @param {Array} licenseInfo - License information array
   * @param {Object} options - Formatting options
   */
  formatAsTable(licenseInfo, options = {}) {
    const table = new Table({
      head: ['Package', 'Version', 'License', 'Type', ...(options.verbose ? ['Homepage', 'Repository'] : [])],
      colWidths: options.verbose ? [25, 12, 15, 12, 30, 40] : [30, 15, 20, 15]
    });

    licenseInfo.forEach(info => {
      const row = [
        info.name,
        info.version,
        this.colorLicense(info.license),
        info.type
      ];

      if (options.verbose) {
        row.push(info.homepage || 'N/A');
        row.push(info.repository || 'N/A');
      }

      table.push(row);
    });

    console.log(table.toString());
  }

  /**
   * Color code license based on common license types
   * @param {string} license - License string
   * @returns {string} Colored license string
   */
  colorLicense(license) {
    const permissiveLicenses = ['MIT', 'Apache-2.0', 'BSD-3-Clause', 'BSD-2-Clause', 'ISC'];
    const copyleftLicenses = ['GPL-3.0', 'GPL-2.0', 'LGPL-3.0', 'LGPL-2.1'];

    if (permissiveLicenses.includes(license)) {
      return chalk.green(license);
    } else if (copyleftLicenses.includes(license)) {
      return chalk.yellow(license);
    } else if (license === 'Unknown') {
      return chalk.red(license);
    } else {
      return chalk.cyan(license);
    }
  }

  /**
   * Format output as JSON
   * @param {Array} licenseInfo - License information array
   */
  formatAsJson(licenseInfo) {
    console.log(JSON.stringify(licenseInfo, null, 2));
  }

  /**
   * Format output as CSV
   * @param {Array} licenseInfo - License information array
   */
  formatAsCsv(licenseInfo) {
    console.log('Package,Version,License,Type,Homepage,Repository');
    licenseInfo.forEach(info => {
      console.log(`"${info.name}","${info.version}","${info.license}","${info.type}","${info.homepage}","${info.repository}"`);
    });
  }

  /**
   * Generate license summary
   * @param {Array} licenseInfo - License information array
   */
  generateSummary(licenseInfo) {
    const licenseCount = {};
    const typeCount = {};

    licenseInfo.forEach(info => {
      licenseCount[info.license] = (licenseCount[info.license] || 0) + 1;
      typeCount[info.type] = (typeCount[info.type] || 0) + 1;
    });

    console.log(chalk.bold('\\n📊 License Summary:'));
    Object.entries(licenseCount)
      .sort(([,a], [,b]) => b - a)
      .forEach(([license, count]) => {
        console.log(`  ${this.colorLicense(license)}: ${count} packages`);
      });

    console.log(chalk.bold('\\n📦 Dependency Types:'));
    Object.entries(typeCount).forEach(([type, count]) => {
      console.log(`  ${chalk.cyan(type)}: ${count} packages`);
    });

    console.log(chalk.bold(`\\n📈 Total packages analyzed: ${licenseInfo.length}`));
  }
}

// CLI Configuration
program
  .name('license-finder')
  .description('Find license types of npm package dependencies')
  .version('1.0.0');

program
  .command('analyze')
  .description('Analyze dependencies in package.json')
  .option('-p, --path <path>', 'Path to package.json', './package.json')
  .option('--no-prod', 'Exclude production dependencies')
  .option('--no-dev', 'Exclude development dependencies')
  .option('--peer', 'Include peer dependencies')
  .option('-f, --format <format>', 'Output format (table, json, csv)', 'table')
  .option('-v, --verbose', 'Show additional information')
  .option('-s, --summary', 'Show license summary')
  .action(async (options) => {
    try {
      const finder = new LicenseFinder();
      const licenseInfo = await finder.analyzeDependencies(options.path, options);

      switch (options.format) {
        case 'json':
          finder.formatAsJson(licenseInfo);
          break;
        case 'csv':
          finder.formatAsCsv(licenseInfo);
          break;
        default:
          finder.formatAsTable(licenseInfo, options);
      }

      if (options.summary) {
        finder.generateSummary(licenseInfo);
      }
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Default command
program
  .argument('[path]', 'Path to package.json', './package.json')
  .option('-f, --format <format>', 'Output format (table, json, csv)', 'table')
  .option('-v, --verbose', 'Show additional information')
  .option('-s, --summary', 'Show license summary')
  .action(async (packagePath, options) => {
    try {
      const finder = new LicenseFinder();
      const licenseInfo = await finder.analyzeDependencies(packagePath, { prod: true, dev: true });

      switch (options.format) {
        case 'json':
          finder.formatAsJson(licenseInfo);
          break;
        case 'csv':
          finder.formatAsCsv(licenseInfo);
          break;
        default:
          finder.formatAsTable(licenseInfo, options);
      }

      if (options.summary) {
        finder.generateSummary(licenseInfo);
      }
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program.parse();