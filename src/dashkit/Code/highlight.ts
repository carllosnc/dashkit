export type CodeTokenType =
  | 'keyword'
  | 'string'
  | 'number'
  | 'comment'
  | 'tag'
  | 'attr'
  | 'property'
  | 'function'
  | 'variable'
  | 'operator'
  | 'punctuation'
  | 'plain';

export interface CodeToken {
  type: CodeTokenType;
  value: string;
}

export const CODE_TOKEN_CLASSES: Record<CodeTokenType, string> = {
  keyword: 'text-ds-primary-600 dark:text-ds-primary-400 font-medium',
  string: 'text-ds-success-600 dark:text-ds-success-400',
  number: 'text-ds-warning-600 dark:text-ds-warning-300',
  comment: 'text-muted-foreground italic',
  tag: 'text-ds-danger-600 dark:text-ds-danger-400',
  attr: 'text-ds-warning-600 dark:text-ds-warning-300',
  property: 'text-ds-info-600 dark:text-ds-info-400',
  function: 'text-ds-info-600 dark:text-ds-info-400',
  variable: 'text-ds-warning-600 dark:text-ds-warning-300',
  operator: 'text-muted-foreground',
  punctuation: 'text-muted-foreground',
  plain: 'text-foreground',
};

type TokenRule = {
  type: CodeTokenType;
  pattern: RegExp;
};

const JS_TS_RULES: TokenRule[] = [
  { type: 'comment', pattern: /\/\/.*|\/\*[\s\S]*?\*\// },
  { type: 'string', pattern: /`(?:\\[\s\S]|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/ },
  {
    type: 'keyword',
    pattern:
      /\b(?:import|export|from|default|as|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|new|class|extends|implements|interface|type|enum|async|await|yield|typeof|instanceof|in|of|true|false|null|undefined|void|readonly|public|private|protected)\b/,
  },
  { type: 'number', pattern: /\b0[xXbBoO][\da-fA-F_]+n?\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b/ },
  { type: 'function', pattern: /\b[a-zA-Z_$][\w$]*(?=\s*\()/ },
  { type: 'operator', pattern: /=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?|[+\-*/%=<>!&|^~?:]/ },
  { type: 'punctuation', pattern: /[{}[\]();.,]/ },
];

const JSON_RULES: TokenRule[] = [
  { type: 'property', pattern: /"(?:\\.|[^"\\])*"(?=\s*:)/ },
  { type: 'string', pattern: /"(?:\\.|[^"\\])*"/ },
  { type: 'keyword', pattern: /\b(?:true|false|null)\b/ },
  { type: 'number', pattern: /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/ },
  { type: 'punctuation', pattern: /[{}[\]:,]/ },
];

const BASH_RULES: TokenRule[] = [
  { type: 'comment', pattern: /#.*/ },
  { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'[^']*'/ },
  { type: 'variable', pattern: /\$\{[^}]+\}|\$[a-zA-Z_]\w*/ },
  {
    type: 'keyword',
    pattern:
      /\b(?:if|then|else|elif|fi|for|while|do|done|case|esac|in|function|export|local|return|exit|echo|cd|npm|npx|bun|bunx|pnpm|yarn|git|curl|mkdir|rm|cp|mv|cat|grep)\b/,
  },
  { type: 'operator', pattern: /&&|\|\||>>|<<|[|><=]/ },
  { type: 'number', pattern: /\b\d+\b/ },
];

const CSS_RULES: TokenRule[] = [
  { type: 'comment', pattern: /\/\*[\s\S]*?\*\// },
  { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/ },
  { type: 'keyword', pattern: /@[a-zA-Z-]+/ },
  { type: 'variable', pattern: /--[a-zA-Z0-9-]+/ },
  { type: 'property', pattern: /[a-zA-Z-]+(?=\s*:)/ },
  { type: 'number', pattern: /-?\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?\b|#[0-9a-fA-F]{3,8}\b/ },
  { type: 'punctuation', pattern: /[{}[\]():;,]/ },
];

const HTML_RULES: TokenRule[] = [
  { type: 'comment', pattern: /<!--[\s\S]*?-->/ },
  { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/ },
  { type: 'tag', pattern: /<\/?[a-zA-Z][\w:-]*/ },
  { type: 'attr', pattern: /\b[a-zA-Z_:][\w:.-]*(?=\s*=)/ },
  { type: 'punctuation', pattern: /\/?>|[=]/ },
];

function getRulesForLanguage(language?: string): TokenRule[] | null {
  if (!language) return null;
  const norm = language.trim().toLowerCase();
  switch (norm) {
    case 'ts':
    case 'tsx':
    case 'typescript':
    case 'js':
    case 'jsx':
    case 'javascript':
      return JS_TS_RULES;
    case 'json':
    case 'jsonc':
      return JSON_RULES;
    case 'bash':
    case 'sh':
    case 'shell':
    case 'zsh':
      return BASH_RULES;
    case 'css':
    case 'scss':
      return CSS_RULES;
    case 'html':
    case 'xml':
    case 'svg':
      return HTML_RULES;
    default:
      return null;
  }
}

function tokenizeWithRules(source: string, rules: TokenRule[]): CodeToken[] {
  const combined = new RegExp(
    rules.map((r, i) => `(?<t${i}>${r.pattern.source})`).join('|'),
    'g'
  );

  const tokens: CodeToken[] = [];
  let lastIndex = 0;

  for (const match of source.matchAll(combined)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      tokens.push({ type: 'plain', value: source.slice(lastIndex, matchIndex) });
    }

    let matchedType: CodeTokenType = 'plain';
    if (match.groups) {
      for (let i = 0; i < rules.length; i++) {
        if (match.groups[`t${i}`] !== undefined) {
          matchedType = rules[i]!.type;
          break;
        }
      }
    }

    tokens.push({ type: matchedType, value: match[0] });
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < source.length) {
    tokens.push({ type: 'plain', value: source.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Tokenizes source code into per-line arrays of syntax tokens.
 * Splits multi-line tokens (like block comments or template literals) across lines
 * so each line can be rendered independently with line numbers.
 */
export function highlightCode(source: string, language?: string): CodeToken[][] {
  const normalized = source.replace(/\n$/, '');
  const rules = getRulesForLanguage(language);

  if (!rules) {
    return normalized.split('\n').map((line) => [{ type: 'plain', value: line }]);
  }

  const rawTokens = tokenizeWithRules(normalized, rules);
  const lines: CodeToken[][] = [[]];

  for (const token of rawTokens) {
    const parts = token.value.split('\n');
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) {
        lines.push([]);
      }
      const part = parts[i]!;
      if (part.length > 0) {
        lines[lines.length - 1]!.push({ type: token.type, value: part });
      }
    }
  }

  return lines;
}
