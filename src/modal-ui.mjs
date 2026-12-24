import { applyTextEdit, normalizeTextInput, validateNumberInput } from './data/text-input.mjs';

const MODAL_DEPTH = { backdrop: 1000, panel: 1001, content: 1002, surface: 1003, hit: 1004, label: 1005 };
const FOCUS_DEPTH = 500;

export const modalUI = {
    resetKeyboardNavigation() {
        if (this.modal?.caret) this.tweens.killTweensOf(this.modal.caret);
        this.modal = null;
        this.keyboardFocus = null;
        this.keyboardFocusables = [];
        this.focusRing = null;
        this.backAction = null;
    },
    registerKeyboardControl({ x, y, width, height, callback, active = false }) {
        if (!this.keyboardFocusables) this.keyboardFocusables = [];
        this.keyboardFocusables.push({ x, y, width, height, callback, active });
        return this.keyboardFocusables.length - 1;
    },
    updateFocusRing() {
        if (!this.focusRing?.active) {
            if (this.modal || this.keyboardFocus == null) return;
            this.focusRing = this.add.graphics().setDepth(FOCUS_DEPTH);
            this.screenElements?.push(this.focusRing);
        }
        this.focusRing.clear();
        const entry = this.keyboardFocusables?.[this.keyboardFocus];
        if (!entry || this.modal) return;
        this.focusRing.lineStyle(3, 0xffe99a, 0.95).strokeRoundedRect(
            entry.x - entry.width / 2 - 4, entry.y - entry.height / 2 - 4,
            entry.width + 8, entry.height + 8, 9
        );
    },
    moveKeyboardFocus(direction) {
        const list = this.keyboardFocusables || [];
        if (!list.length) return;
        if (this.keyboardFocus == null || !list[this.keyboardFocus]) {
            this.keyboardFocus = 0;
            this.updateFocusRing();
            return;
        }
        const [dxDir, dyDir] = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]
        }[direction] || [0, 0];
        const current = list[this.keyboardFocus];
        let best = -1;
        let bestScore = Infinity;
        let fallback = -1;
        let fallbackScore = Infinity;
        list.forEach((entry, index) => {
            if (index === this.keyboardFocus) return;
            const dx = entry.x - current.x;
            const dy = entry.y - current.y;
            const primary = dx * dxDir + dy * dyDir;
            if (primary <= 6) return;
            const secondary = Math.abs(dx * dyDir - dy * dxDir);
            const score = primary + secondary * 2.2;
            if (score < fallbackScore) { fallbackScore = score; fallback = index; }
            if (secondary <= primary * 1.5 + 70 && score < bestScore) { bestScore = score; best = index; }
        });
        const target = best >= 0 ? best : fallback;
        if (target >= 0) {
            this.keyboardFocus = target;
            this.updateFocusRing();
        }
    },
    handleGlobalKeyDown(event) {
        if (this.modal) {
            this.handleModalKey(event);
            return;
        }
        if (event.defaultPrevented) return;
        if (event.key === 'Escape') {
            if (typeof this.backAction === 'function') {
                event.preventDefault();
                this.backAction();
            }
            return;
        }
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
            if (!this.keyboardFocusables?.length) return;
            event.preventDefault();
            this.moveKeyboardFocus(event.key);
            return;
        }
        if (event.key === 'Enter' && this.keyboardFocus != null) {
            const entry = this.keyboardFocusables?.[this.keyboardFocus];
            if (!entry) return;
            event.preventDefault();
            this.gameAudio?.effect('click');
            entry.callback();
        }
    },
    closeModal() {
        const modal = this.modal;
        if (!modal) return;
        this.modal = null;
        if (modal.caret) this.tweens.killTweensOf(modal.caret);
        if (modal.hiddenInput) {
            modal.hiddenInput.remove();
            modal.hiddenInput = null;
        }
        for (const element of modal.elements) {
            if (element?.destroy) element.destroy();
        }
        if (this.screenElements) {
            this.screenElements = this.screenElements.filter(element => !modal.elements.includes(element));
        }
        this.updateFocusRing();
    },
    setModalError(message) {
        if (!this.modal?.errorText) return;
        this.modal.errorText.setText(message || '');
    },
    refreshModal() {
        const modal = this.modal;
        if (!modal || modal.kind !== 'text') return;
        const empty = modal.value === '';
        modal.fieldText.setText(empty ? (modal.placeholder || '') : modal.value)
            .setColor(empty ? '#7193a3' : '#edf5f5');
        modal.caret.x = modal.fieldText.x + (empty ? 0 : modal.fieldText.width) + 3;
    },
    submitModal() {
        const modal = this.modal;
        if (!modal) return;
        if (modal.kind === 'confirm') {
            const onConfirm = modal.onConfirm;
            this.closeModal();
            onConfirm?.();
            return;
        }
        const raw = modal.value.trim();
        if (modal.numeric) {
            const result = validateNumberInput(raw, { min: modal.min, max: modal.max });
            if (!result.ok) return this.setModalError(result.error);
            this.closeModal();
            modal.onSubmit?.(result.value);
            return;
        }
        if (!modal.allowEmpty && !raw) return this.setModalError('Escribe un valor.');
        if (typeof modal.validate === 'function') {
            const error = modal.validate(raw);
            if (error) return this.setModalError(error);
        }
        this.closeModal();
        modal.onSubmit?.(raw);
    },
    handleModalKey(event) {
        const modal = this.modal;
        if (!modal) return false;
        if (modal.hiddenInput) return false; // el input HTML maneja el teclado (incluye móvil)
        if (event.key === 'Escape') {
            event.preventDefault();
            this.closeModal();
            modal.onCancel?.();
            return true;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            this.submitModal();
            return true;
        }
        if (modal.kind !== 'text' || event.isComposing) return false;
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v') {
            event.preventDefault();
            const read = navigator.clipboard?.readText?.();
            read?.then(text => {
                if (this.modal !== modal) return;
                modal.value = normalizeTextInput(modal.value + text, {
                    maxLength: modal.maxLength, numeric: modal.numeric
                });
                this.setModalError('');
                this.refreshModal();
            }).catch(() => {});
            return true;
        }
        const next = applyTextEdit(modal.value, event.key, {
            maxLength: modal.maxLength, numeric: modal.numeric
        });
        if (next === null) return false;
        event.preventDefault();
        modal.value = next;
        this.setModalError('');
        this.refreshModal();
        return true;
    },
    addModalButton(elements, x, y, width, height, label, callback) {
        const surface = this.addElement(this.add.graphics().setDepth(MODAL_DEPTH.surface));
        elements.push(surface);
        const paint = state => this.drawButtonSurface(surface, x, y, width, height, state);
        paint('normal');
        const button = this.addElement(this.add.rectangle(x, y, width, height, 0xffffff, 0.001)
            .setDepth(MODAL_DEPTH.hit).setInteractive({ useHandCursor: true }));
        elements.push(button);
        const text = this.addText(x, y, label, { fontSize: '14px', fontStyle: 'bold', color: '#edf5f5' })
            .setDepth(MODAL_DEPTH.label);
        elements.push(text);
        button.on('pointerover', () => { paint('hover'); text.setColor('#ffe3a1'); });
        button.on('pointerout', () => { paint('normal'); text.setColor('#edf5f5'); });
        button.on('pointerdown', () => {
            this.gameAudio?.effect('click');
            callback();
        });
    },
    openTextInput(options = {}) {
        this.closeModal();
        const modal = {
            kind: 'text',
            value: normalizeTextInput(options.value ?? '', {
                maxLength: options.maxLength ?? 40, numeric: options.numeric === true
            }),
            maxLength: options.maxLength ?? 40,
            numeric: options.numeric === true,
            min: options.min,
            max: options.max,
            allowEmpty: options.allowEmpty !== false,
            placeholder: options.placeholder ?? '',
            validate: options.validate,
            onSubmit: options.onSubmit,
            onCancel: options.onCancel,
            elements: []
        };
        const elements = modal.elements;
        const add = element => { elements.push(element); return this.addElement(element); };
        add(this.add.rectangle(500, 300, 1000, 600, 0x050c12, 0.62)
            .setDepth(MODAL_DEPTH.backdrop).setInteractive());
        const panel = add(this.add.graphics().setDepth(MODAL_DEPTH.panel));
        panel.fillStyle(0x142736, 0.99).fillRoundedRect(180, 148, 640, 304, 16);
        panel.lineStyle(2, 0xe9c77e, 0.95).strokeRoundedRect(180, 148, 640, 304, 16);
        elements.push(this.addText(500, 182, options.title || 'ESCRIBIR', {
            fontSize: '24px', fontStyle: 'bold', color: '#f5d982', align: 'center'
        }).setDepth(MODAL_DEPTH.content));
        elements.push(this.addText(500, 218, options.hint || '', {
            fontSize: '14px', color: '#c5edc4', align: 'center', wordWrap: { width: 560 }
        }).setDepth(MODAL_DEPTH.content));
        const field = add(this.add.rectangle(500, 280, 544, 46, 0x0c1b27)
            .setStrokeStyle(2, 0xe9c77e).setDepth(MODAL_DEPTH.content).setInteractive({ useHandCursor: true }));
        modal.fieldText = this.addText(252, 280, '', {
            fontSize: '20px', color: '#edf5f5'
        }).setOrigin(0, 0.5).setDepth(MODAL_DEPTH.content);
        elements.push(modal.fieldText);
        modal.caret = add(this.add.rectangle(255, 280, 2, 24, 0xe9c77e).setOrigin(0, 0.5).setDepth(MODAL_DEPTH.content));
        modal.errorText = this.addText(500, 322, '', {
            fontSize: '13px', fontStyle: 'bold', color: '#ff9292'
        }).setDepth(MODAL_DEPTH.content);
        elements.push(modal.errorText);
        this.addModalButton(elements, 360, 378, 210, 44, options.cancelLabel || 'CANCELAR', () => {
            this.closeModal();
            options.onCancel?.();
        });
        this.addModalButton(elements, 640, 378, 210, 44, options.submitLabel || 'ACEPTAR', () => this.submitModal());
        elements.push(this.addText(500, 422, 'Enter para aceptar · Esc para cancelar', {
            fontSize: '11px', color: '#7193a3'
        }).setDepth(MODAL_DEPTH.content));
        this.modal = modal;
        const input = document.createElement('input');
        input.type = modal.numeric ? 'number' : 'text';
        input.value = modal.value;
        input.maxLength = modal.maxLength;
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('autocapitalize', 'off');
        input.setAttribute('spellcheck', 'false');
        Object.assign(input.style, { position: 'fixed', left: '50%', top: '20px', width: '1px', height: '1px', opacity: '0.01', border: '0', padding: '0', background: 'transparent', color: 'transparent', zIndex: '10000' });
        document.body.appendChild(input);
        modal.hiddenInput = input;
        const focusInput = () => { try { input.focus({ preventScroll: true }); } catch { input.focus(); } };
        field.on('pointerdown', focusInput);
        input.addEventListener('input', () => {
            modal.value = normalizeTextInput(input.value, { maxLength: modal.maxLength, numeric: modal.numeric === true });
            this.refreshModal();
        });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); this.submitModal(); }
            if (e.key === 'Escape') { e.preventDefault(); this.closeModal(); options.onCancel?.(); }
        });
        this.refreshModal();
        focusInput();
        if (this.motionEnabled()) {
            this.tweens.add({
                targets: modal.caret, alpha: { from: 1, to: 0.15 },
                duration: 520, yoyo: true, repeat: -1
            });
        }
        this.updateFocusRing();
    },
    openConfirm(options = {}) {
        this.closeModal();
        const modal = {
            kind: 'confirm', onConfirm: options.onConfirm, onCancel: options.onCancel, elements: []
        };
        const elements = modal.elements;
        const add = element => { elements.push(element); return this.addElement(element); };
        add(this.add.rectangle(500, 300, 1000, 600, 0x050c12, 0.62)
            .setDepth(MODAL_DEPTH.backdrop).setInteractive());
        const panel = add(this.add.graphics().setDepth(MODAL_DEPTH.panel));
        panel.fillStyle(0x142736, 0.99).fillRoundedRect(190, 175, 620, 250, 16);
        panel.lineStyle(2, 0xe9c77e, 0.95).strokeRoundedRect(190, 175, 620, 250, 16);
        elements.push(this.addText(500, 214, options.title || 'CONFIRMAR', {
            fontSize: '24px', fontStyle: 'bold', color: '#f5d982', align: 'center'
        }).setDepth(MODAL_DEPTH.content));
        elements.push(this.addText(500, 272, options.message || '', {
            fontSize: '16px', color: '#edf5f5', align: 'center', wordWrap: { width: 540 }
        }).setDepth(MODAL_DEPTH.content));
        this.addModalButton(elements, 365, 368, 210, 44, options.cancelLabel || 'CANCELAR', () => {
            this.closeModal();
            options.onCancel?.();
        });
        this.addModalButton(elements, 635, 368, 210, 44, options.confirmLabel || 'CONFIRMAR', () => this.submitModal());
        elements.push(this.addText(500, 408, 'Enter para confirmar · Esc para cancelar', {
            fontSize: '11px', color: '#7193a3'
        }).setDepth(MODAL_DEPTH.content));
        this.modal = modal;
        this.updateFocusRing();
    }
};
