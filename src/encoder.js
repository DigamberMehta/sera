/**
 * SERA Encoder - Converts JSON to token-efficient SERA format
 * 
 * Format Specification:
 * - Field names: Use short identifiers (3-4 chars) with camelCase
 * - Objects: key=value,key2=value2 or nested{...}
 * - Arrays: [val1,val2,val3]
 * - Strings: No quotes unless containing special chars (=,{,},[,],\n,\t)
 * - Numbers: Raw values
 * - Booleans: t/f (true/false)
 * - Null: ~ (tilde)
 * - Escaping: \ for special characters
 */

export class SeraEncoder {
  constructor(options = {}) {
    this.options = {
      // Field name mapping for common patterns
      fieldMap: options.fieldMap || this._getDefaultFieldMap(),
      // Maximum field name length before abbreviation
      maxFieldLength: options.maxFieldLength || 4,
      // Enable aggressive abbreviation
      aggressive: options.aggressive || false,
      ...options
    };
  }

  /**
   * Default field name abbreviations
   */
  _getDefaultFieldMap() {
    return {
      'location': 'loc',
      'weather': 'wx',
      'temperature': 'temp',
      'condition': 'cond',
      'wind_speed': 'wind',
      'vehicle': 'veh',
      'duration_days': 'days',
      'description': 'desc',
      'message': 'msg',
      'timestamp': 'ts',
      'identifier': 'id',
      'status': 'stat',
      'response': 'resp',
      'request': 'req',
      'configuration': 'cfg',
      'settings': 'set',
      'metadata': 'meta',
      'parameters': 'params',
      'attributes': 'attrs',
      'properties': 'props',
      'information': 'info',
      'data': 'dat',
      'value': 'val',
      'count': 'cnt',
      'total': 'tot',
      'maximum': 'max',
      'minimum': 'min',
      'average': 'avg',
      'address': 'addr',
      'telephone': 'tel',
      'email': 'mail',
      'name': 'nm',
      'type': 'typ',
      'category': 'cat',
      'priority': 'pri',
      'level': 'lvl'
    };
  }

  /**
   * Abbreviate field name
   */
  _abbreviateField(field) {
    // Check predefined mapping first
    if (this.options.fieldMap[field]) {
      return this.options.fieldMap[field];
    }

    // Don't abbreviate short fields
    if (field.length <= this.options.maxFieldLength) {
      return field;
    }

    // Remove common suffixes
    const suffixes = ['_id', '_name', '_value', '_type', '_date', '_time'];
    let abbreviated = field;
    for (const suffix of suffixes) {
      if (abbreviated.endsWith(suffix)) {
        abbreviated = abbreviated.slice(0, -suffix.length);
        break;
      }
    }

    // Convert snake_case to camelCase and take initials
    if (abbreviated.includes('_')) {
      const parts = abbreviated.split('_');
      abbreviated = parts[0].slice(0, 2) + parts.slice(1).map(p => p[0]).join('');
    } else if (this.options.aggressive && abbreviated.length > this.options.maxFieldLength) {
      // Extract consonants or take first N chars
      const consonants = abbreviated.replace(/[aeiou]/gi, '');
      abbreviated = consonants.length >= 3 ? consonants.slice(0, 4) : abbreviated.slice(0, 4);
    }

    return abbreviated.toLowerCase();
  }

  /**
   * Check if string needs quoting
   */
  _needsQuoting(str) {
    if (typeof str !== 'string') return false;
    // Check for special characters that would break parsing
    return /[=,{}\[\]\n\t\\]/.test(str) || str.includes(' ') || str === '' || str === '~' || str === 't' || str === 'f';
  }

  /**
   * Escape special characters in strings
   */
  _escapeString(str) {
    return str
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t')
      .replace(/=/g, '\\=')
      .replace(/,/g, '\\,')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\[/g, '\\[')
      .replace(/\]/g, '\\]');
  }

  /**
   * Encode a value based on its type
   */
  _encodeValue(value, isNested = true) {
    // Null
    if (value === null) {
      return '~';
    }

    // Boolean
    if (typeof value === 'boolean') {
      return value ? 't' : 'f';
    }

    // Number
    if (typeof value === 'number') {
      return String(value);
    }

    // String
    if (typeof value === 'string') {
      if (this._needsQuoting(value)) {
        return `"${this._escapeString(value)}"`;
      }
      return value;
    }

    // Array
    if (Array.isArray(value)) {
      const encoded = value.map(v => this._encodeValue(v, true)).join(',');
      return `[${encoded}]`;
    }

    // Object
    if (typeof value === 'object') {
      return this._encodeObject(value, isNested);
    }

    // Fallback
    return String(value);
  }

  /**
   * Encode an object
   */
  _encodeObject(obj, isNested = true) {
    const entries = Object.entries(obj).map(([key, value]) => {
      const shortKey = this._abbreviateField(key);
      
      // For nested objects/arrays, use compact syntax without =
      if (typeof value === 'object' && value !== null) {
        const encodedValue = this._encodeValue(value, true);
        return `${shortKey}${encodedValue}`;
      }
      
      // For primitives, use key=value
      const encodedValue = this._encodeValue(value, true);
      return `${shortKey}=${encodedValue}`;
    });

    const content = entries.join(',');
    return isNested ? `{${content}}` : content;
  }

  /**
   * Main encoding method
   */
  encode(data) {
    if (typeof data !== 'object' || data === null) {
      throw new Error('SERA encoding requires an object as input');
    }

    if (Array.isArray(data)) {
      return this._encodeValue(data, true);
    }

    // For root level, use newline separation for better readability
    const entries = Object.entries(data).map(([key, value]) => {
      const shortKey = this._abbreviateField(key);
      
      // For nested objects/arrays, use compact syntax without =
      if (typeof value === 'object' && value !== null) {
        const encodedValue = this._encodeValue(value, true);
        return `${shortKey}${encodedValue}`;
      }
      
      // For primitives, use key=value
      const encodedValue = this._encodeValue(value, true);
      return `${shortKey}=${encodedValue}`;
    });

    return entries.join('\n');
  }

  /**
   * Encode with metadata for reconstruction
   */
  encodeWithMetadata(data) {
    const encoded = this.encode(data);
    const fieldMapping = {};
    
    // Build reverse mapping for fields that were abbreviated
    const extractFields = (obj) => {
      if (Array.isArray(obj)) {
        // Handle arrays - recursively extract from each element
        for (const item of obj) {
          if (typeof item === 'object' && item !== null) {
            extractFields(item);
          }
        }
      } else if (typeof obj === 'object' && obj !== null) {
        // Handle objects
        for (const [key, value] of Object.entries(obj)) {
          const abbreviated = this._abbreviateField(key);
          if (abbreviated !== key) {
            fieldMapping[abbreviated] = key;
          }
          
          if (typeof value === 'object' && value !== null) {
            extractFields(value);
          }
        }
      }
    };
    
    extractFields(data);
    
    return {
      encoded,
      fieldMapping: Object.keys(fieldMapping).length > 0 ? fieldMapping : null
    };
  }
}
