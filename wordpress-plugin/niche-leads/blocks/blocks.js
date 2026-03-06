(function (blocks, element) {
    let el = element.createElement;

    blocks.registerBlockType('niche/lead-form', {
        title: 'Niche Lead Form',
        icon: 'email',
        category: 'widgets',

        edit: function () {
            return el(
                'p',
                { style: { padding: '12px', background: '#f3f3f3' } },
                'Niche Lead Form will render here.'
            );
        },

        save: function () {
            return null; // Dynamic block (rendered in PHP)
        }
    });

})(
    window.wp.blocks,
    window.wp.element
);