document.addEventListener('DOMContentLoaded', () => {

    const swiper = new Swiper('.swiper', {
        loop: true,
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
    });

    const languageSelect = document.getElementById('language-select');
    const fontFamilySelect = document.getElementById('font-family');
    const fontSizeInput = document.getElementById('font-size');
    const fontColorInput = document.getElementById('font-color');
    const addTextBtn = document.getElementById('add-text-btn');

    let activeTextElement = null;

    function setupTextElement(element) {
        const dragHandle = document.createElement('div');
        dragHandle.className = 'drag-handle';
        element.appendChild(dragHandle);

        makeDraggable(element, dragHandle);

        element.addEventListener('click', () => {
            if (activeTextElement) {
                activeTextElement.classList.remove('selected');
            }
            activeTextElement = element;
            element.classList.add('selected');
            updateControls(element);
        });
    }

    function makeDraggable(element, dragHandle) {
        let isDragging = false;
        let offsetX, offsetY;

        dragHandle.addEventListener('mousedown', (e) => {
            isDragging = true;
            offsetX = e.clientX - element.getBoundingClientRect().left;
            offsetY = e.clientY - element.getBoundingClientRect().top;
            dragHandle.style.cursor = 'grabbing';
            e.preventDefault();
            e.stopPropagation();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const parent = element.parentElement;
            const parentRect = parent.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();

            let newLeft = e.clientX - parentRect.left - offsetX;
            let newTop = e.clientY - parentRect.top - offsetY;

            const maxLeft = parentRect.width - elementRect.width;
            const maxTop = parentRect.height - elementRect.height;
            
            newLeft = Math.max(0, Math.min(newLeft, maxLeft));
            newTop = Math.max(0, Math.min(newTop, maxTop));

            element.style.left = `${newLeft}px`;
            element.style.top = `${newTop}px`;
            element.style.transform = 'none';
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            dragHandle.style.cursor = 'move';
        });
    }

    function updateControls(element) {
        const computedStyle = window.getComputedStyle(element);
        languageSelect.value = element.lang || 'en';
        fontFamilySelect.value = computedStyle.fontFamily.split(',')[0].replace(/"/g, '').trim();
        fontSizeInput.value = parseInt(computedStyle.fontSize, 10);
        fontColorInput.value = rgbToHex(computedStyle.color);
    }

    function applySettings() {
        if (!activeTextElement) return;

        activeTextElement.style.fontFamily = fontFamilySelect.value;
        activeTextElement.style.fontSize = `${fontSizeInput.value}px`;
        activeTextElement.style.color = fontColorInput.value;

        const selectedOption = languageSelect.options[languageSelect.selectedIndex];
        const lang = selectedOption.value;
        const direction = selectedOption.dataset.direction || 'ltr';

        activeTextElement.lang = lang;
        activeTextElement.dir = direction;
        activeTextElement.style.direction = direction;
    }

    languageSelect.addEventListener('change', applySettings);
    fontFamilySelect.addEventListener('change', applySettings);
    fontSizeInput.addEventListener('input', applySettings);
    fontColorInput.addEventListener('input', applySettings);

    addTextBtn.addEventListener('click', () => {
        const activeSlide = document.querySelector('.swiper-slide-active');
        if (!activeSlide) return;

        const newText = document.createElement('div');
        newText.classList.add('text-element');
        newText.setAttribute('contenteditable', 'true');
        newText.textContent = 'New Text';

        const selectedOption = languageSelect.options[languageSelect.selectedIndex];
        const lang = selectedOption.value;
        const direction = selectedOption.dataset.direction || 'ltr';
        newText.lang = lang;
        newText.dir = direction;
        newText.style.direction = direction;

        activeSlide.appendChild(newText);
        setupTextElement(newText);
        newText.click();
        newText.focus();
    });

    document.querySelectorAll('.text-element').forEach(setupTextElement);
    
    document.querySelector('.swiper').addEventListener('click', (e) => {
        if (e.target.classList.contains('swiper-slide') || e.target.tagName === 'IMG') {
            if (activeTextElement) {
                activeTextElement.classList.remove('selected');
                activeTextElement = null;
            }
        }
    });

    function rgbToHex(rgb) {
        if (!rgb) return '#ffffff';
        let sep = rgb.indexOf(",") > -1 ? "," : " ";
        rgb = rgb.substr(4).split(")")[0].split(sep);
        let r = (+rgb[0]).toString(16).padStart(2, '0');
        let g = (+rgb[1]).toString(16).padStart(2, '0');
        let b = (+rgb[2]).toString(16).padStart(2, '0');
        return "#" + r + g + b;
    }
});