/**
 * local/astryx-first: in screens (features/, app/), Tailwind is for layout only. Type, colour and
 * surface come from Astryx components (docs/FRONTEND.md section 2b):
 *
 *  - type sizes, weights, families, tracking, case: `text-sm`, `text-body`, `font-semibold`,
 *    `font-mono`, `tracking-tight`, `uppercase` -> `<Text type size weight>` / `<Heading level>`;
 *  - text colour: `text-fg-muted` -> `<Text color="secondary">`;
 *  - surfaces: `bg-*`, `border-*`, `rounded-*`, `shadow-*`, `ring-*`, `divide-*`, gradients
 *    -> Card, Section, Divider, Badge, Token.
 *
 * Alignment and wrapping (`text-center`, `text-nowrap`...) stay allowed: they are layout.
 * Checks className strings and cn()/clsx()/cx() arguments, with any variant prefix (`sm:`, `hover:`).
 */

const CLASS_ATTRIBUTE = /[cC]lassName$/;
const CLASS_FUNCTIONS = new Set(['cn', 'clsx', 'cva', 'cx', 'twMerge']);

const TEXT_LAYOUT = /^text-(left|center|right|start|end|justify|wrap|nowrap|balance|pretty|ellipsis|clip)$/;
const BANNED = [
  [/^text-/, 'text size/colour', '<Text type|size|color> or <Heading level>'],
  [/^font-/, 'font weight/family', '<Text weight> or <Text type="code">'],
  [/^tracking-/, 'letter spacing', 'the theme type scale (Text/Heading)'],
  [/^(uppercase|lowercase|capitalize)$/, 'text case', 'plain Text; the theme owns casing'],
  [/^bg-/, 'background', 'Card, Section variant or Badge'],
  [/^border(-|$)/, 'border', 'Card, Section dividers or Divider'],
  [/^rounded(-|$)/, 'radius', 'an Astryx surface (Card, Section)'],
  [/^shadow(-|$)/, 'shadow', 'Card elevation'],
  [/^ring(-|$)/, 'ring', 'an Astryx surface or focus style'],
  [/^divide(-|$)/, 'divider', 'Divider or List'],
];

/** `hover:md:!bg-red-500` -> `bg-red-500`; arbitrary values may contain ':' so split outside brackets. */
function baseUtility(token) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i += 1) {
    const c = token[i];
    if (c === '[') depth += 1;
    else if (c === ']') depth -= 1;
    else if (c === ':' && depth === 0) start = i + 1;
  }
  return token.slice(start).replace(/^!/, '').replace(/^-/, '');
}

function jsxAttributeName(node) {
  return node.type === 'JSXAttribute' && node.name.type === 'JSXIdentifier' ? node.name.name : null;
}

function isClassContext(ancestors) {
  for (let i = ancestors.length - 1; i >= 0; i -= 1) {
    const a = ancestors[i];
    const attr = jsxAttributeName(a);
    if (attr !== null) return CLASS_ATTRIBUTE.test(attr);
    if (a.type === 'CallExpression' && a.callee.type === 'Identifier' && CLASS_FUNCTIONS.has(a.callee.name)) return true;
    if (a.type === 'ImportDeclaration' || a.type === 'ExportNamedDeclaration') return false;
  }
  return false;
}

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Tailwind only for layout in screens; type, colour and surfaces come from Astryx' },
    schema: [],
    messages: {
      banned: "'{{value}}' sets {{what}} by hand. Use {{use}} (docs/FRONTEND.md 2b: Astryx first, Tailwind for layout only).",
    },
  },
  create(context) {
    function check(node, text) {
      if (!isClassContext(context.sourceCode.getAncestors(node))) return;
      for (const token of text.split(/\s+/)) {
        if (!token) continue;
        const u = baseUtility(token);
        if (TEXT_LAYOUT.test(u)) continue;
        const hit = BANNED.find(([re]) => re.test(u));
        if (hit) context.report({ node, messageId: 'banned', data: { value: token, what: hit[1], use: hit[2] } });
      }
    }
    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked ?? node.value.raw);
      },
    };
  },
};
