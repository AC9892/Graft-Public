/* Public syntax presentation shared by every code sample on this site. */
((root) => {
  const palette = Object.freeze({
    at: '#A0A0A0', auto: '#4EC9B0', cpu: '#FF8A80', gpu: '#76D275',
    qpu: '#F0A6FF', npu: '#D4FF70', fpga: '#FFCC80', dsp: '#80DEEA',
    sim: '#B0BEC5', remote: '#82AAFF', vm: '#C3A6FF', shell: '#C7D96F',
    addon: '#C586C0', property: '#E5C07B', unit: '#569CD6',
    compare: '#E06C75', inclusive: '#56B6C2', tolerance: '#FF79C6',
    pipeline: '#FF79C6', number: '#B5CEA8', variable: '#9CDCFE',
    function: '#DCDCAA', type: '#4EC9B0', width: '#A78BFA',
    string: '#CE9178', declaration: '#569CD6', control: '#C586C0',
    extern: '#FF5555', mutation: '#FFB454', adapt: '#D4FF70',
    qkernel: '#F0A6FF', affine: '#9CA3AF', comment: '#6A9955', endian: '#569CD6'
  });
  const declarations = new Set(['def', 'pack', 'effect', 'import', 'type', 'as']);
  const controls = new Set(['return', 'if', 'else', 'while', 'loop', 'break', 'continue', 'require', 'ensure']);
  const properties = new Set(['purity', 'perm', 'det', 'stateful', 'pure', 'nondet']);
  const targets = new Set(['auto', 'cpu', 'gpu', 'qpu', 'npu', 'fpga', 'dsp', 'sim', 'remote', 'vm', 'shell']);
  const instructions = new Set('mov add sub and or xor cmp test jmp je jne jb jae jbe ja jl jge jle jg ret nop'.split(' '));
  const registers = /^(?:r(?:ax|cx|dx|bx|sp|bp|si|di|[89]|1[0-5]))$/i;
  const operators = new Map([[':=', 'mutation'], ['|>', 'pipeline'], ['<', 'compare'],
    ['>', 'compare'], ['<=', 'inclusive'], ['>=', 'inclusive'], ['@', 'at'],
    ['~', 'tolerance'], ['^', 'affine']]);

  function tokenize(source, language) {
    const tokens = [];
    const assembly = language === 'asm';
    if (!assembly && language !== 'hl') return [{ text: source }];
    const pattern = assembly
      ? /;[^\r\n]*|\b(?:0x[\da-f]+|0b[01]+|\d+)\b|[a-z_]\w*/gi
      : /"(?:\\.|[^"\\])*"|#[^\r\n]*|\bextern[ \t]+asm\b|\b(?:0x[\da-fA-F]+|0b[01]+|\d+)\b|:=|\|>|<=|>=|[<>@~^]|[a-zA-Z_]\w*/g;
    let position = 0;
    let afterAt = false;
    for (const match of source.matchAll(pattern)) {
      const text = match[0];
      const gap = source.slice(position, match.index);
      if (gap) tokens.push({ text: gap });
      const next = source.slice(match.index + text.length);
      const lower = text.toLowerCase();
      const sized = !assembly && /^(u|i)(8|16|32|64|128)(le|be)?$/.exec(text);
      let kind;
      if (text.startsWith(assembly ? ';' : '#')) kind = 'comment';
      else if (text.startsWith('"')) kind = 'string';
      else if (/^\d/.test(text)) kind = 'number';
      else if (assembly) {
        if (/^\s*:/.test(next)) kind = 'function';
        else if (registers.test(text)) kind = 'variable';
        else if (instructions.has(lower)) kind = 'declaration';
        else kind = 'variable';
      } else if (afterAt && /^[ \t]*$/.test(gap) && targets.has(text)) kind = text;
      else if (operators.has(text)) kind = operators.get(text);
      else if (text === 'adapt' || text === 'qkernel') kind = text;
      else if (/^extern\s+asm$/.test(text)) kind = 'extern';
      else if (declarations.has(text)) kind = 'declaration';
      else if (controls.has(text)) kind = 'control';
      else if (properties.has(text)) kind = 'property';
      else if (/^(?:bool|str|bytes|unit)$/.test(text)) kind = 'type';
      else if (/^\s*\(/.test(next)) kind = 'function';
      else kind = 'variable';
      if (sized) {
        tokens.push({ text: sized[1], kind: 'type' }, { text: sized[2], kind: 'width' });
        if (sized[3]) tokens.push({ text: sized[3], kind: 'endian' });
      } else tokens.push({ text, kind });
      afterAt = !assembly && text === '@';
      position = match.index + text.length;
    }
    if (position < source.length) tokens.push({ text: source.slice(position) });
    return tokens;
  }
  const syntax = Object.freeze({ palette, tokenize });
  if (typeof module === 'object') module.exports = syntax;
  else root.GraftSyntax = syntax;
})(globalThis);
