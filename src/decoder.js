/**
 * SERA Decoder - Converts SERA format back to JSON
 */

export class SeraDecoder {
  constructor(options = {}) {
    this.options = {
      // Field mapping to restore original names
      fieldMapping: options.fieldMapping || {},
      ...options
    };
  }

  /**
   * Restore original field name if mapping exists
   */
  _restoreFieldName(abbreviated) {
    return this.options.fieldMapping[abbreviated] || abbreviated;
  }

  /**
   * Unescape special characters
   */
  _unescapeString(str) {
    return str
      .replace(/\\\[/g, '[')
      .replace(/\\\]/g, ']')
      .replace(/\\\{/g, '{')
      .replace(/\\\}/g, '}')
      .replace(/\\,/g, ',')
      .replace(/\\=/g, '=')
      .replace(/\\t/g, '\t')
      .replace(/\\n/g, '\n')
      .replace(/\\\\/g, '\\');
  }

  /**
   * Tokenize SERA string into parseable tokens
   */
  _tokenize(input) {
    const tokens = [];
    let i = 0;
    let current = '';
    let inQuotes = false;
    let escaped = false;

    while (i < input.length) {
      const char = input[i];

      if (escaped) {
        current += char;
        escaped = false;
        i++;
        continue;
      }

      if (char === '\\') {
        current += char;
        escaped = true;
        i++;
        continue;
      }

      if (char === '"') {
        inQuotes = !inQuotes;
        if (!inQuotes && current.length > 0) {
          // End of quoted string
          tokens.push({ type: 'string', value: current });
          current = '';
        }
        i++;
        continue;
      }

      if (inQuotes) {
        current += char;
        i++;
        continue;
      }

      // Special characters outside quotes
      if (char === '=' || char === '{' || char === '}' || char === '[' || char === ']' || char === ',' || char === '\n') {
        if (current.length > 0) {
          tokens.push({ type: 'literal', value: current.trim() });
          current = '';
        }
        if (char !== '\n' && char !== ' ') {
          tokens.push({ type: 'symbol', value: char });
        }
        i++;
        continue;
      }

      current += char;
      i++;
    }

    if (current.trim().length > 0) {
      tokens.push({ type: 'literal', value: current.trim() });
    }

    return tokens;
  }

  /**
   * Parse tokens into value
   */
  _parseValue(tokens, index) {
    const token = tokens[index.current];
    
    if (!token) {
      throw new Error(`Unexpected end of input at position ${index.current}`);
    }

    // Quoted string
    if (token.type === 'string') {
      index.current++;
      return this._unescapeString(token.value);
    }

    // Array
    if (token.type === 'symbol' && token.value === '[') {
      return this._parseArray(tokens, index);
    }

    // Object
    if (token.type === 'symbol' && token.value === '{') {
      return this._parseObject(tokens, index);
    }

    // Literal value
    if (token.type === 'literal') {
      const value = token.value;
      index.current++;

      // Null
      if (value === '~') {
        return null;
      }

      // Boolean
      if (value === 't') {
        return true;
      }
      if (value === 'f') {
        return false;
      }

      // Number
      if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(value)) {
        return parseFloat(value);
      }

      // String without quotes
      return value;
    }

    throw new Error(`Unexpected token at position ${index.current}: ${JSON.stringify(token)}`);
  }

  /**
   * Parse array
   */
  _parseArray(tokens, index) {
    const result = [];
    
    // Skip opening bracket
    index.current++;

    while (index.current < tokens.length) {
      const token = tokens[index.current];

      // End of array
      if (token.type === 'symbol' && token.value === ']') {
        index.current++;
        return result;
      }

      // Parse value
      result.push(this._parseValue(tokens, index));

      // Check for comma or end
      const next = tokens[index.current];
      if (next && next.type === 'symbol' && next.value === ',') {
        index.current++; // Skip comma
      } else if (next && next.type === 'symbol' && next.value === ']') {
        // Will be handled in next iteration
        continue;
      }
    }

    throw new Error('Unclosed array');
  }

  /**
   * Parse object
   */
  _parseObject(tokens, index) {
    const result = {};
    
    // Skip opening brace
    index.current++;

    while (index.current < tokens.length) {
      const token = tokens[index.current];

      // End of object
      if (token.type === 'symbol' && token.value === '}') {
        index.current++;
        return result;
      }

      // Parse key
      if (token.type !== 'literal') {
        throw new Error(`Expected key at position ${index.current}, got ${JSON.stringify(token)}`);
      }

      const key = this._restoreFieldName(token.value);
      index.current++;

      // Check for = or nested object/array
      const next = tokens[index.current];
      
      if (!next) {
        throw new Error(`Unexpected end after key "${key}"`);
      }

      let value;

      if (next.type === 'symbol' && next.value === '=') {
        // key=value format
        index.current++; // Skip =
        value = this._parseValue(tokens, index);
      } else if (next.type === 'symbol' && (next.value === '{' || next.value === '[')) {
        // key{...} or key[...] format (nested without =)
        value = this._parseValue(tokens, index);
      } else {
        throw new Error(`Expected = or nested structure after key "${key}", got ${JSON.stringify(next)}`);
      }

      result[key] = value;

      // Check for comma or end
      const after = tokens[index.current];
      if (after && after.type === 'symbol' && after.value === ',') {
        index.current++; // Skip comma
      } else if (after && after.type === 'symbol' && after.value === '}') {
        // Will be handled in next iteration
        continue;
      }
    }

    throw new Error('Unclosed object');
  }

  /**
   * Parse root level (newline-separated key=value pairs)
   */
  _parseRoot(tokens) {
    const result = {};
    const index = { current: 0 };

    while (index.current < tokens.length) {
      const token = tokens[index.current];

      if (token.type !== 'literal') {
        throw new Error(`Expected key at position ${index.current}, got ${JSON.stringify(token)}`);
      }

      const key = this._restoreFieldName(token.value);
      index.current++;

      const next = tokens[index.current];
      
      if (!next) {
        throw new Error(`Unexpected end after key "${key}"`);
      }

      let value;

      if (next.type === 'symbol' && next.value === '=') {
        // key=value format
        index.current++; // Skip =
        value = this._parseValue(tokens, index);
      } else if (next.type === 'symbol' && (next.value === '{' || next.value === '[')) {
        // key{...} or key[...] format
        value = this._parseValue(tokens, index);
      } else {
        throw new Error(`Expected = or nested structure after key "${key}"`);
      }

      result[key] = value;
    }

    return result;
  }

  /**
   * Main decoding method
   */
  decode(seraString) {
    if (typeof seraString !== 'string') {
      throw new Error('SERA decoding requires a string as input');
    }

    if (seraString.trim() === '') {
      return {};
    }

    const tokens = this._tokenize(seraString);
    
    // Check if root level array
    if (tokens.length > 0 && tokens[0].type === 'symbol' && tokens[0].value === '[') {
      const index = { current: 0 };
      return this._parseArray(tokens, index);
    }

    return this._parseRoot(tokens);
  }
}
