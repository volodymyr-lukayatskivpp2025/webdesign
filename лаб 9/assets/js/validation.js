const form = document.querySelector('.appointment-form');

if (form) {
    const serviceSelect = form.elements.service;
    const customSelect = form.querySelector('.custom-select');
    const customButton = form.querySelector('.custom-select-button');
    const customValue = form.querySelector('.custom-select-value');
    const customOptions = form.querySelector('.custom-select-options');
    const textFields = [...form.querySelectorAll('input:not([type="checkbox"]), textarea, select')];
    const fieldErrors = new Map(textFields.map((field) => [
        field.id,
        form.querySelector(`#${field.id}-error`)
    ]));
    const phoneProgress = form.querySelector('#phone-progress');

    const rules = {
        name: {
            empty: 'Введіть ваше ім’я',
            invalid: 'Введіть коректне ім’я'
        },
        'pet-name': {
            empty: 'Введіть ім’я домашнього улюбленця',
            invalid: 'Ім’я улюбленця має містити щонайменше 2 символи'
        },
        email: {
            empty: 'Введіть електронну пошту',
            invalid: 'Введіть коректну електронну пошту'
        },
        service: {
            empty: 'Оберіть тип послуги',
            invalid: 'Оберіть доступний тип послуги'
        },
        phone: {
            empty: 'Введіть номер телефону',
            invalid: 'Введіть коректний номер телефону'
        },
        message: {
            empty: 'Введіть повідомлення',
            invalid: 'Повідомлення має містити не менше 10 символів'
        }
    };

    const setDescription = (control, error, includeError) => {
        if (!control || !error) {
            return;
        }

        const ids = new Set((control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
        ids.delete(error.id);
        if (includeError) {
            ids.add(error.id);
        }
        if (ids.size) {
            control.setAttribute('aria-describedby', [...ids].join(' '));
        } else {
            control.removeAttribute('aria-describedby');
        }
    };

    const setFieldState = (field, valid, message = '', showSuccess = true) => {
        const control = field.id === 'service' ? customButton : field;
        const invalid = !valid;
        const formField = field.closest('.form-field');
        const value = field.value.trim();
        const error = fieldErrors.get(field.id);

        field.setAttribute('aria-invalid', String(invalid));
        control?.setAttribute('aria-invalid', String(invalid));

        if (formField) {
            formField.dataset.state = valid ? (value ? 'success' : 'normal') : 'error';
        }

        if (error) {
            const text = valid ? (value && showSuccess ? '✓ Коректно' : '') : message;
            if (field.id === 'phone') {
                error.setAttribute('aria-live', valid ? 'off' : 'polite');
            }
            error.textContent = text;
            setDescription(control, error, Boolean(text));
        }
    };

    const getPhoneError = (value) => {
        if (!value) {
            return 'Введіть номер телефону';
        }
        if (value.startsWith('0')) {
            return 'Почніть номер з +380';
        }
        if (/[^+0-9]/.test(value)) {
            if (/[A-Za-zА-яІіЇїЄєҐґ]/u.test(value)) {
                return 'Приберіть літери з номера';
            }
            return 'Не використовуйте пробіли, дужки або дефіси';
        }
        if (value.startsWith('+380')) {
            const digitsAfterCode = value.slice(4).replace(/\D/g, '').length;
            if (digitsAfterCode < 9) {
                return 'Після +380 введіть ще цифри';
            }
            if (digitsAfterCode > 9) {
                return 'Після +380 має бути рівно 9 цифр';
            }
        }
        return 'Номер має починатися з +380';
    };

    const showPhoneProgress = (field) => {
        const value = field.value.trim();

        if (!value) {
            phoneProgress.textContent = '';
            return;
        }

        if (/[A-Za-zА-яІіЇїЄєҐґ]/u.test(value)) {
            phoneProgress.textContent = 'Літери в номері не допускаються';
        } else if (value.startsWith('0')) {
            phoneProgress.textContent = 'Введіть міжнародний формат: +380...';
        } else if (/[\s()-]/.test(value)) {
            phoneProgress.textContent = 'Введіть номер без пробілів, дужок і дефісів';
        } else if (value.startsWith('+380')) {
            const remaining = 9 - value.slice(4).replace(/\D/g, '').length;
            phoneProgress.textContent = remaining > 0
                ? `Залишилося ввести цифр: ${remaining}`
                : 'Після +380 має бути рівно 9 цифр';
        } else if (value.startsWith('+')) {
            phoneProgress.textContent = 'Після знака «+» використовуйте код +380';
        } else {
            phoneProgress.textContent = 'Почніть номер із +380';
        }
    };

    const validateField = (field, onlyIfValid = false, showSuccess = true) => {
        if (!rules[field.id]) {
            return true;
        }

        const value = field.value.trim();
        let valid = !field.required || value.length > 0;
        let message = valid ? '' : rules[field.id].empty;

        if (valid && field.type === 'email') {
            valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            message = valid ? '' : rules[field.id].invalid;
        }

        if (valid && field.id === 'phone') {
            valid = /^\+380\d{9}$/.test(value);
            message = valid ? '' : getPhoneError(value);
        }

        if (valid && field.id === 'name') {
            valid = value.length >= 2;
            message = valid ? '' : rules[field.id].invalid;
        }

        if (valid && field.id === 'pet-name') {
            valid = value.length >= 2;
            message = valid ? '' : rules[field.id].invalid;
        }

        if (valid && field.id === 'service') {
            const allowedValues = [...serviceSelect.options]
                .filter((option) => !option.disabled && option.value)
                .map((option) => option.value);
            valid = allowedValues.includes(value);
            message = valid ? '' : rules[field.id].invalid;
        }

        if (valid && field.id === 'message') {
            valid = value.length >= 10;
            message = valid ? '' : rules[field.id].invalid;
        }

        if (!valid && onlyIfValid) {
            return false;
        }

        setFieldState(field, valid, message, showSuccess);
        return valid;
    };

    const consent = form.elements.consent;
    const consentError = document.getElementById('consent-error');
    const successModal = document.getElementById('success-modal');
    const closeModalButton = document.getElementById('close-success-modal');
    const submitButton = form.querySelector('.submit-button');
    let isSubmitting = false;

    const closeSuccessModal = () => {
        successModal.hidden = true;
        document.body.classList.remove('modal-open');
        submitButton.focus();
    };

    const openSuccessModal = () => {
        successModal.hidden = false;
        document.body.classList.add('modal-open');
        closeModalButton.focus();
    };

    closeModalButton.addEventListener('click', closeSuccessModal);
    successModal.querySelector('[data-modal-backdrop]').addEventListener('click', closeSuccessModal);

    document.addEventListener('keydown', (event) => {
        if (successModal.hidden) {
            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();
            closeSuccessModal();
            return;
        }

        if (event.key === 'Tab') {
            const focusableElements = successModal.querySelectorAll(
                'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );
            const first = focusableElements[0];
            const last = focusableElements[focusableElements.length - 1];

            if (!first) {
                event.preventDefault();
            } else if (event.shiftKey && (document.activeElement === first || !successModal.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !successModal.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    if (customSelect && customButton && customOptions) {
        const options = [...serviceSelect.options]
            .filter((option) => !option.disabled && option.value)
            .map((selectOption, index) => {
                const option = document.createElement('li');
                option.id = `service-option-${index}`;
                option.setAttribute('role', 'option');
                option.setAttribute('aria-selected', 'false');
                option.tabIndex = -1;
                option.dataset.value = selectOption.value;
                option.textContent = selectOption.textContent.trim();
                customOptions.append(option);
                return option;
            });
        let activeOptionIndex = -1;
        let typeaheadBuffer = '';
        let typeaheadTimeout;

        const syncCustomSelect = () => {
            const selectedOption = options.find((option) => option.dataset.value === serviceSelect.value);
            customValue.textContent = selectedOption?.textContent || 'Оберіть послугу';
            options.forEach((option) => {
                option.setAttribute('aria-selected', String(option === selectedOption));
            });
        };

        const setActiveOption = (index) => {
            activeOptionIndex = (index + options.length) % options.length;
            options.forEach((option, optionIndex) => {
                option.dataset.active = String(optionIndex === activeOptionIndex);
            });
            customButton.setAttribute('aria-activedescendant', options[activeOptionIndex].id);
        };

        const setListboxOpen = (open) => {
            customButton.setAttribute('aria-expanded', String(open));
            customOptions.hidden = !open;

            if (!open) {
                customButton.removeAttribute('aria-activedescendant');
                options.forEach((option) => delete option.dataset.active);
                activeOptionIndex = -1;
            }
        };

        const selectOption = (option) => {
            serviceSelect.value = option.dataset.value;
            serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
            setListboxOpen(false);
            customButton.focus();
        };

        const openListbox = (initialIndex = null) => {
            setListboxOpen(true);
            const selectedIndex = options.findIndex((option) => option.dataset.value === serviceSelect.value);
            setActiveOption(initialIndex ?? (selectedIndex >= 0 ? selectedIndex : 0));
        };

        serviceSelect.addEventListener('change', syncCustomSelect);
        customButton.addEventListener('click', () => {
            const isOpen = customButton.getAttribute('aria-expanded') === 'true';
            if (isOpen) {
                setListboxOpen(false);
            } else {
                openListbox();
            }
        });

        customButton.addEventListener('focus', () => {
            const formField = customButton.closest('.form-field');
            if (formField.dataset.state === 'normal') {
                formField.dataset.state = 'focus';
            }
        });

        customButton.addEventListener('blur', () => {
            setListboxOpen(false);
            validateField(serviceSelect);
        });

        customButton.addEventListener('keydown', (event) => {
            const isOpen = customButton.getAttribute('aria-expanded') === 'true';

            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (!isOpen) {
                    openListbox(event.key === 'ArrowUp' ? options.length - 1 : undefined);
                } else {
                    setActiveOption(activeOptionIndex + (event.key === 'ArrowDown' ? 1 : -1));
                }
                return;
            }

            if (event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                if (!isOpen) {
                    openListbox(event.key === 'Home' ? 0 : options.length - 1);
                } else {
                    setActiveOption(event.key === 'Home' ? 0 : options.length - 1);
                }
                return;
            }

            if ((event.key === 'Enter' || event.key === ' ') && isOpen) {
                event.preventDefault();
                if (activeOptionIndex >= 0) {
                    selectOption(options[activeOptionIndex]);
                }
                return;
            }

            if (event.key === 'Escape') {
                if (isOpen) {
                    event.preventDefault();
                    setListboxOpen(false);
                }
                return;
            }

            if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                const character = event.key.toLocaleLowerCase('uk');
                typeaheadBuffer += character;
                window.clearTimeout(typeaheadTimeout);
                typeaheadTimeout = window.setTimeout(() => {
                    typeaheadBuffer = '';
                }, 700);

                const selectedIndex = options.findIndex((option) => option.dataset.value === serviceSelect.value);
                const searchFrom = isOpen ? activeOptionIndex + 1 : selectedIndex + 1;
                const findMatch = (query, start) => {
                    for (let offset = 0; offset < options.length; offset += 1) {
                        const index = (start + offset + options.length) % options.length;
                        if (options[index].textContent.trim().toLocaleLowerCase('uk').startsWith(query)) {
                            return index;
                        }
                    }
                    return -1;
                };
                let matchIndex = findMatch(typeaheadBuffer, searchFrom);

                if (matchIndex < 0 && typeaheadBuffer.length > 1) {
                    typeaheadBuffer = character;
                    matchIndex = findMatch(typeaheadBuffer, searchFrom);
                }

                if (matchIndex >= 0) {
                    event.preventDefault();
                    if (!isOpen) {
                        openListbox(matchIndex);
                    }
                    setActiveOption(matchIndex);
                }
            }
        });

        options.forEach((option) => {
            option.addEventListener('mousedown', (event) => {
                event.preventDefault();
            });
            option.addEventListener('click', () => {
                selectOption(option);
            });
        });

        document.addEventListener('click', (event) => {
            if (!customSelect.contains(event.target)) {
                setListboxOpen(false);
            }
        });
    }

    const validateConsent = () => {
        const valid = consent.checked;
        const consentField = consent.closest('.consent-field');
        consent.setAttribute('aria-invalid', String(!valid));
        consentField.dataset.state = valid ? 'success' : 'error';
        consentError.dataset.state = valid ? 'success' : 'error';
        consentError.textContent = valid ? '' : 'Підтвердьте згоду для відправки форми';
        if (valid) {
            consent.removeAttribute('aria-describedby');
        } else {
            consent.setAttribute('aria-describedby', consentError.id);
        }
        return valid;
    };

    const clearSuccessStateWhileEditing = (field) => {
        const formField = field.closest('.form-field');
        if (formField.dataset.state !== 'success') {
            return;
        }

        formField.dataset.state = 'focus';
        const control = field.id === 'service' ? customButton : field;
        const error = fieldErrors.get(field.id);
        if (error) {
            error.textContent = '';
            setDescription(control, error, false);
        }
    };

    textFields.forEach((field) => {
        field.setAttribute('aria-invalid', 'false');
        field.closest('.form-field').dataset.state = 'normal';
        field.addEventListener('focus', () => {
            const formField = field.closest('.form-field');
            if (formField.dataset.state === 'normal') {
                formField.dataset.state = 'focus';
            }
        });
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (field.id === 'phone') {
                if (field.getAttribute('aria-invalid') === 'true') {
                    if (validateField(field, true, false)) {
                        phoneProgress.textContent = '';
                        return;
                    }
                } else {
                    clearSuccessStateWhileEditing(field);
                    if (/^\+380\d{9}$/.test(field.value.trim())) {
                        field.closest('.form-field').dataset.state = 'success';
                        phoneProgress.textContent = '';
                        return;
                    }
                }
                showPhoneProgress(field);
                return;
            }

            if (field.getAttribute('aria-invalid') === 'true') {
                validateField(field, true, false);
            } else {
                clearSuccessStateWhileEditing(field);
            }
        });
        field.addEventListener('change', () => validateField(field));
    });

    consent.closest('.consent-field').dataset.state = 'normal';
    consentError.dataset.state = 'normal';
    customButton?.setAttribute('aria-invalid', 'false');
    consent.addEventListener('focus', () => {
        if (!consent.checked) {
            consent.closest('.consent-field').dataset.state = 'focus';
        }
    });
    consent.addEventListener('blur', validateConsent);
    consent.addEventListener('change', validateConsent);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }

        const fieldsValid = textFields
            .map((field) => validateField(field))
            .every(Boolean);
        const consentValid = validateConsent();

        if (fieldsValid && consentValid) {
            isSubmitting = true;
            submitButton.disabled = true;
            submitButton.textContent = 'Обробка...';
            form.setAttribute('aria-busy', 'true');
            await new Promise((resolve) => window.setTimeout(resolve, 650));
            form.removeAttribute('aria-busy');
            submitButton.disabled = false;
            submitButton.textContent = 'Надіслати';
            isSubmitting = false;
            openSuccessModal();
        } else {
            const invalidField = textFields.find((field) => field.getAttribute('aria-invalid') === 'true');
            const focusTarget = invalidField?.id === 'service'
                ? customButton
                : invalidField || (consentValid ? null : consent);
            focusTarget?.focus();
        }
    });
}