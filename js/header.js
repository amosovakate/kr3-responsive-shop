
document.addEventListener('DOMContentLoaded', function () {

    const menuButton = document.getElementById('mobile-menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');

    if (!menuButton || !mobileNav) {
        console.error('Не найдена кнопка бургера или мобильное меню!');
        return;
    }

    function closeMobileMenu() {
        mobileNav.classList.remove('is-open');
        menuButton.classList.remove('active');

        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Открыть меню');
    }

    // Открытие и закрытие меню
    menuButton.addEventListener('click', function () {
        const isOpen = mobileNav.classList.toggle('is-open');

        menuButton.classList.toggle('active', isOpen);
        menuButton.setAttribute('aria-expanded', isOpen);

        menuButton.setAttribute(
            'aria-label',
            isOpen ? 'Закрыть меню' : 'Открыть меню'
        );
    });

    // Закрытие при переходе по ссылке
    mobileNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', closeMobileMenu);
    });

    // Закрытие клавишей Escape
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            closeMobileMenu();
        }
    });

    // Закрытие при переходе на десктоп
    window.addEventListener('resize', function () {
        if (window.innerWidth > 768) {
            closeMobileMenu();
        }
    });

});
