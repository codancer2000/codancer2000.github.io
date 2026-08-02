(function() {
    // eslint-disable-next-line no-unused-vars
    let pjax;

    function initPjax() {
        try {
            const Pjax = window.Pjax || function() {};
            pjax = new Pjax({
                selectors: [
                    'head title',
                    '.columns',
                    '.navbar-start',
                    '.navbar-end',
                    '.searchbox',
                    '#back-to-top',
                    '[data-pjax]',
                    '.pjax-reload'
                ]
            });
        } catch (e) {
            console.warn('PJAX error: ' + e);
        }
    }

    // Re-render KaTeX math formulas after each PJAX page transition
    document.addEventListener('pjax:success', function() {
        if (typeof renderMathInElement !== 'undefined') {
            document.querySelectorAll('[role="article"] > .content').forEach(function(element) {
                renderMathInElement(element, {
                    delimiters: [
                        {left: '$$', right: '$$', display: true},
                        {left: '$', right: '$', display: false},
                        {left: '\\(', right: '\\)', display: false},
                        {left: '\\[', right: '\\]', display: true}
                    ]
                });
            });
        }
    });

    document.addEventListener('DOMContentLoaded', () => initPjax());
}());
