const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { parse } = require('acorn'); // Already in the dashboard's npm ci lockfile.

// These legacy dashboard constants are not a mobile contract, an enabled
// feature, or a permission. Do not treat arbitrary new differences as optional.
const dashboardOnly = new Set(['ALERT_FIELDS', 'ALERT_TYPES', 'FAVORITE_FIELDS', 'BOARD_FIELDS', 'BOARD_COLORS']);
const dashboardPaths = new Set(['ALERTS', 'FAVORITES', 'CUSTOM_BOARDS', 'ARCHIVED_FEEDBACK', 'SYSTEM_CONFIG']);
const required = [
  'DB_PATHS', 'ROLES', 'USER_FIELDS', 'SETTINGS_DEFAULTS', 'LOG_FIELDS', 'LOG_ACTIONS',
  'LOG_LEVELS', 'FEEDBACK_FIELDS', 'FINE_TUNE_FIELDS', 'THEMES', 'EMOTIONS',
];

// Parse literal data only. Never execute modules from the second checkout.
function literal(node, name) {
  if (node?.type === 'Literal' && (node.value === null || ['number', 'boolean', 'string'].includes(typeof node.value))) {
    return node.value;
  }
  if (node?.type === 'ArrayExpression') return node.elements.map(item => literal(item, name));
  if (node?.type !== 'ObjectExpression') throw new Error('Expected literal data in ' + name);
  const fields = Object.create(null);
  for (const property of node.properties) {
    if (property.type !== 'Property' || property.kind !== 'init' || property.computed || property.method) {
      throw new Error('Unsupported property in ' + name);
    }
    const key = property.key.name ?? property.key.value;
    if (Object.hasOwn(fields, key)) throw new Error('Duplicate key ' + name + '.' + key);
    fields[key] = literal(property.value, name + '.' + key);
  }
  return fields;
}

function readSchema(source, dashboard) {
  const result = Object.create(null);
  const ast = parse(source, { sourceType: 'module', ecmaVersion: 'latest' });
  for (const statement of ast.body) {
    if (statement.type !== 'ExportNamedDeclaration' || statement.declaration?.type !== 'VariableDeclaration') continue;
    for (const { id, init } of statement.declaration.declarations) {
      if (!dashboard && id.name === 'COLLECTIONS' && init?.name === 'DB_PATHS') continue;
      if (dashboard && dashboardOnly.has(id.name)) continue;
      result[id.name] = literal(init, id.name);
    }
  }
  for (const name of required) {
    if (!Object.hasOwn(result, name)) throw new Error('Missing export ' + name);
  }
  if (dashboard) for (const key of dashboardPaths) delete result.DB_PATHS[key];
  return result;
}

function checkParity(mobileSource, dashboardSource) {
  const mobile = readSchema(mobileSource, false);
  const dashboard = readSchema(dashboardSource, true);
  const differences = [];
  for (const name of new Set([...Object.keys(mobile), ...Object.keys(dashboard)])) {
    const left = mobile[name];
    const right = dashboard[name];
    if (isDeepStrictEqual(left, right)) continue;
    if (!left || !right || Array.isArray(left) || Array.isArray(right)
        || typeof left !== 'object' || typeof right !== 'object') {
      differences.push(name);
      continue;
    }
    for (const field of new Set([...Object.keys(left), ...Object.keys(right)])) {
      if (!isDeepStrictEqual(left[field], right[field])) differences.push(name + '.' + field);
    }
  }
  if (differences.length) throw new Error('Shared schema drift in ' + differences.join(', '));
  return Object.keys(mobile).length;
}

module.exports = { checkParity };

if (require.main === module) {
  const mobile = fs.readFileSync(process.argv[2], 'utf8');
  const dashboard = fs.readFileSync(path.resolve(__dirname, '../src/shared/schema.js'), 'utf8');
  console.log(checkParity(mobile, dashboard), 'shared schema groups match the pinned Voice mobile source.');
}
