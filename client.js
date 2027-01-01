window.__ModuleLoader__.load({
  id: '@local/dsh-step-meter',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

    const react = require('react');
    const h = react.createElement;

    // \u5230\u591a\u5c11\u6b65\u8be5\u6362\u4f1a\u8bdd\uff1b80% \u53d8\u9ec4\u3001100% \u53d8\u7ea2
    const LIMIT = 1500;
    const WARN_RATIO = 0.8;

    function StepPill(props) {
      const useProjection = props && props.useProjection;
      const stats = typeof useProjection === 'function'
        ? useProjection('sessionStats')
        : null;
      const steps = stats && typeof stats.steps === 'number' ? stats.steps : 0;
      const ratio = LIMIT > 0 ? steps / LIMIT : 0;
      const color = ratio >= 1 ? '#f87171' : (ratio >= WARN_RATIO ? '#fbbf24' : undefined);

      return h('span', {
        'data-step-meter': 'true',
        title: '\u672c\u4f1a\u8bdd\u5df2\u7ed3\u675f\u7684\u6a21\u578b\u6b65\u6570\uff08\u6bcf\u6b21\u6a21\u578b\u8bf7\u6c42\u7b97\u4e00\u6b65\uff09',
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '12px',
          lineHeight: '16px',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
          opacity: ratio >= WARN_RATIO ? 1 : 0.78,
          color: color || 'inherit'
        }
      }, '\u6b65\u6570 ' + steps + ' / ' + LIMIT);
    }

    function apply(ctx) {
      ctx.slots.inject('conversation.composer.dock', () =>
        ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'step-meter',
          order: 2
        }, StepPill));
    }

    exports.apply = apply;
    exports.inject = ['slots'];
    return module.exports;
  }
});
