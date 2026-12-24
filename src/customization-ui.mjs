import { STATS, NATURES, ABILITIES, ABILITY_DESCRIPTIONS, ALL_ABILITY_NAMES, getAbilityOptions, getBuild, getLevel, setLevel, saveBuild, calculateStats, natureMultiplier, setBuildValue, setNickname, displayName } from './data/customization.mjs';
import { ITEMS, canEquipItem } from './data/items.mjs';

export const customizationUI = {
    currentBuildPokemon() {
        const roster = this.editingOpponent ? this.opponentSettings.members : this.team;
        return roster[this.selectedMovePokemonIndex ?? 0];
    },
    buildButton(x, y, width, height, label, callback, active = false) {
        const surface = this.addElement(this.add.graphics());
        const paint = state => this.drawButtonSurface(surface, x, y, width, height, state);
        paint(active ? 'active' : 'normal');
        const button = this.addElement(this.add.rectangle(x, y, width, height, 0xffffff, 0.001)
            .setInteractive({ useHandCursor: true }));
        const text = this.addText(x, y, label, { fontSize: '14px', fontStyle: 'bold', color: '#edf5f5' });
        button.on('pointerover', () => { paint('hover'); text.setColor('#ffe3a1'); });
        button.on('pointerout', () => { paint(active ? 'active' : 'normal'); text.setColor('#edf5f5'); });
        button.on('pointerdown', (...args) => {
            this.gameAudio?.effect('click');
            callback(...args);
        });
        this.registerKeyboardControl({ x, y, width, height, callback, active });
    },
    buildPanel(title) {
        this.clearScreen();
        const panel = this.addElement(this.add.graphics());
        panel.fillStyle(0x142736, 0.98).fillRoundedRect(20, 15, 960, 570, 15);
        panel.lineStyle(2, 0x486475, 1).strokeRoundedRect(20, 15, 960, 570, 15);
        panel.lineStyle(2, 0xe9c77e, 0.8).lineBetween(420, 64, 580, 64);
        this.addText(500, 43, title, { fontSize: '28px', fontStyle: 'bold', color: '#f5d982' });
    },
    showBuildEditor() {
        const pokemon = this.currentBuildPokemon();
        if (!pokemon) return this.showMoveEditor();
        const build = getBuild(pokemon);
        const stats = calculateStats(pokemon);
        this.buildPanel('PERSONALIZACIÓN · ' + pokemon.name.toUpperCase());
        this.addElement(this.add.rectangle(215, 305, 350, 430, 0x263f50).setStrokeStyle(2, 0x9bb8c4));
        this.addText(215, 115, displayName(pokemon) + ' · Nv. ' + getLevel(pokemon), { fontSize: '19px', fontStyle: 'bold', color: '#f5d982' });
        const sprite = this.addElement(this.add.image(215, 195, pokemon.name));
        sprite.setScale(Math.min(1.8, 170 / sprite.width, 115 / sprite.height));
        this.animatePokemonSprite(sprite);
        this.buildButton(215, 310, 310, 42, 'Naturaleza · ' + build.nature, () => this.showNatureEditor());
        this.buildButton(215, 355, 310, 42, 'Habilidad · ' + build.ability, () => this.showAbilityEditor());
        this.buildButton(215, 400, 310, 42, 'Nivel · ' + getLevel(pokemon), () => this.showLevelEditor());
        this.buildButton(215, 445, 310, 42, 'Objeto · ' + ITEMS[build.item ?? 'ninguno'].name, () => {
            this.itemCategory = 'all';
            this.itemPage = 0;
            this.showItemEditor();
        });
        this.buildButton(215, 490, 310, 38, 'Mote · ' + (build.nickname || 'Sin mote'), () => {
            this.openTextInput({
                title: 'MOTE',
                hint: 'Hasta 12 caracteres. Déjalo vacío para quitarlo.',
                value: build.nickname || '',
                maxLength: 12,
                placeholder: 'Sin mote',
                submitLabel: 'GUARDAR',
                onSubmit: value => {
                    setNickname(pokemon, value);
                    this.showBuildEditor();
                }
            });
        });
        this.addText(650, 100, 'ESTADÍSTICA', { fontSize: '14px', color: '#f5d982' });
        this.addText(735, 100, 'IV', { fontSize: '14px', color: '#f5d982' });
        this.addText(845, 100, 'EV', { fontSize: '14px', color: '#f5d982' });
        this.addText(925, 100, 'FINAL', { fontSize: '14px', color: '#f5d982' });
        const edit = (kind, key, value) => {
            setBuildValue(pokemon, kind, key, value);
            this.showBuildEditor();
        };
        STATS.forEach(([key, label], index) => {
            const y = 145 + index * 52;
            const multiplier = natureMultiplier(build.nature, key);
            const color = multiplier > 1 ? '#8fea9a' : multiplier < 1 ? '#ff9292' : '#ffffff';
            this.addElement(this.add.rectangle(685, y, 550, 46, 0x263f50).setStrokeStyle(1, 0x527385));
            this.addText(435, y, label, { fontSize: '15px', color }).setOrigin(0, 0.5);
            for (const [kind, x] of [['ivs', 735], ['evs', 845]]) {
                const cell = this.addElement(this.add.rectangle(x, y, 52, 34, 0x35566a)
                    .setStrokeStyle(1, 0x9bb8c4).setInteractive({ useHandCursor: true }));
                this.addText(x, y, String(build[kind][key]), { fontSize: '16px', fontStyle: 'bold' });
                const editValue = () => {
                    this.openTextInput({
                        title: (kind === 'ivs' ? 'IV' : 'EV') + ' · ' + label.toUpperCase(),
                        hint: kind === 'ivs' ? 'Valor entre 0 y 31.' : 'Valor entre 0 y 252.',
                        value: String(build[kind][key]),
                        numeric: true,
                        min: 0,
                        max: kind === 'ivs' ? 31 : 252,
                        maxLength: 3,
                        allowEmpty: false,
                        placeholder: '0',
                        submitLabel: 'APLICAR',
                        onSubmit: value => edit(kind, key, value)
                    });
                };
                cell.on('pointerdown', editValue);
                this.registerKeyboardControl({ x, y, width: 52, height: 34, callback: editValue });
                for (const [dx, delta, symbol] of [[-39, -1, '−'], [39, 1, '+']]) {
                    const control = this.addElement(this.add.rectangle(x + dx, y, 17, 28, 0x477f9b)
                        .setInteractive({ useHandCursor: true }));
                    this.addText(x + dx, y, symbol, { fontSize: '13px' });
                    const step = () => edit(kind, key, build[kind][key] + delta);
                    control.on('pointerdown', step);
                    this.registerKeyboardControl({ x: x + dx, y, width: 17, height: 28, callback: step });
                }
            }
            this.addText(925, y, String(stats[key]), { fontSize: '19px', fontStyle: 'bold', color });
        });
        const total = Object.values(build.evs).reduce((a, b) => a + b, 0);
        this.addText(685, 455, 'EV totales · ' + total + ' / 510', { fontSize: '16px', color: '#f5d982' });
        this.addText(500, 530, 'Pulsa un número para escribirlo o usa − y +. Verde sube y rojo baja por naturaleza.', { fontSize: '13px', color: '#c5edc4' });
        this.createButton(500, 560, 'VOLVER A MOVIMIENTOS', () => this.showMoveEditor());
        this.backAction = () => this.showMoveEditor();
    },
    showLevelEditor() {
        const pokemon = this.currentBuildPokemon();
        const level = getLevel(pokemon);
        this.buildPanel('NIVEL · ' + pokemon.name.toUpperCase());
        this.addElement(this.add.image(500, 170, pokemon.name).setScale(1.5));
        this.addText(500, 270, 'Nivel ' + level, { fontSize: '32px', fontStyle: 'bold', color: '#f5d982' });
        const change = value => {
            setLevel(pokemon, value);
            this.showLevelEditor();
        };
        this.buildButton(350, 340, 90, 44, '− 1', () => change(level - 1));
        this.buildButton(500, 340, 160, 44, 'ESCRIBIR NIVEL', () => {
            this.openTextInput({
                title: 'NIVEL',
                hint: 'Nivel del Pokémon (1–100).',
                value: String(level),
                numeric: true,
                min: 1,
                max: 100,
                maxLength: 3,
                allowEmpty: false,
                placeholder: '50',
                submitLabel: 'APLICAR',
                onSubmit: value => change(value)
            });
        });
        this.buildButton(650, 340, 90, 44, '+ 1', () => change(level + 1));
        this.buildButton(400, 420, 140, 40, 'NIVEL 50', () => change(50));
        this.buildButton(600, 420, 140, 40, 'NIVEL 100', () => change(100));
        this.createButton(500, 552, 'VOLVER A PERSONALIZACIÓN', () => this.showBuildEditor());
        this.backAction = () => this.showBuildEditor();
    },
    showNatureEditor() {
        const pokemon = this.currentBuildPokemon();
        const build = getBuild(pokemon);
        this.buildPanel('NATURALEZA · ' + pokemon.name.toUpperCase());
        const statName = key => STATS.find(([stat]) => stat === key)?.[1];
        NATURES.forEach((nature, index) => {
            const x = 125 + (index % 5) * 188;
            const y = 115 + Math.floor(index / 5) * 80;
            this.buildButton(x, y, 175, 68, '', () => {
                build.nature = nature.name;
                saveBuild(pokemon);
                this.showBuildEditor();
            }, build.nature === nature.name);
            this.addText(x, y - 15, nature.name, { fontSize: '15px', fontStyle: 'bold' });
            this.addText(x, y + 4, nature.up ? '+ ' + statName(nature.up) : 'Neutral', { fontSize: '11px', color: '#8fea9a' });
            if (nature.down) this.addText(x, y + 20, '− ' + statName(nature.down), { fontSize: '11px', color: '#ff9292' });
        });
        this.createButton(500, 552, 'VOLVER', () => this.showBuildEditor());
        this.backAction = () => this.showBuildEditor();
    },
    showItemEditor() {
        const pokemon = this.currentBuildPokemon();
        const build = getBuild(pokemon);
        this.buildPanel('OBJETO · ' + pokemon.name.toUpperCase());
        const category = this.itemCategory ?? 'all';
        for (const [key, label, x] of [['all', 'TODOS', 140], ['berries', 'BAYAS', 380], ['objects', 'OBJETOS', 620], ['mega', 'MEGAPIEDRAS', 860]]) {
            this.buildButton(x, 96, 200, 36, label, () => {
                this.itemCategory = key;
                this.itemPage = 0;
                this.showItemEditor();
            }, category === key);
        }
        const items = Object.entries(ITEMS).filter(([key, item]) => canEquipItem(key, pokemon.name) &&
            (category === 'all' || item.category === category));
        const pages = Math.max(1, Math.ceil(items.length / 5));
        const page = Math.min(this.itemPage ?? 0, pages - 1);
        if (!items.length) this.addText(500, 285, 'No hay objetos de esta categoría para este Pokémon.', { fontSize: '18px' });
        items.slice(page * 5, page * 5 + 5).forEach(([key, item], index) => {
            const y = 150 + index * 63;
            this.buildButton(255, y, 340, 45, item.name, () => {
                build.item = key;
                saveBuild(pokemon);
                this.showBuildEditor();
            }, (build.item ?? 'ninguno') === key);
            this.addText(685, y, item.description, { fontSize: '15px', color: '#c5edc4', wordWrap: { width: 440 } });
        });
        this.buildButton(345, 475, 135, 34, '◀ Anterior', () => {
            this.itemPage = Math.max(0, page - 1); this.showItemEditor();
        });
        this.addText(500, 475, (page + 1) + ' / ' + pages, { fontSize: '15px', color: '#f5d982' });
        this.buildButton(655, 475, 135, 34, 'Siguiente ▶', () => {
            this.itemPage = Math.min(pages - 1, page + 1); this.showItemEditor();
        });
        this.createButton(500, 552, 'VOLVER', () => this.showBuildEditor());
        this.backAction = () => this.showBuildEditor();
    },
    showAbilityEditor() {
        const pokemon = this.currentBuildPokemon();
        const build = getBuild(pokemon);
        this.buildPanel('HABILIDAD · ' + pokemon.name.toUpperCase());
        const mode = this.abilityMode ?? 'species';
        const query = (this.abilityQuery || '').toLowerCase().trim();
        this.buildButton(240, 96, 220, 34, mode === 'species' ? 'DE LA ESPECIE ✓' : 'DE LA ESPECIE', () => { this.abilityMode = 'species'; this.abilityPage = 0; this.showAbilityEditor(); }, mode === 'species');
        this.buildButton(500, 96, 220, 34, mode === 'all' ? 'TODAS ✓' : 'TODAS', () => { this.abilityMode = 'all'; this.abilityPage = 0; this.showAbilityEditor(); }, mode === 'all');
        this.buildButton(760, 96, 220, 34, query ? 'BUSCAR: ' + this.abilityQuery.slice(0, 10) : 'BUSCAR HABILIDAD', () => {
            this.openTextInput({
                title: 'BUSCAR HABILIDAD',
                value: this.abilityQuery || '',
                maxLength: 30,
                placeholder: 'Ej: Intimidación',
                onSubmit: value => { this.abilityQuery = String(value || '').trim(); this.abilityPage = 0; this.showAbilityEditor(); }
            });
        });
        const base = (mode === 'all' ? ALL_ABILITY_NAMES : (ABILITIES[pokemon.name] || []));
        const list = base.filter(a => !query || a.toLowerCase().includes(query) || (ABILITY_DESCRIPTIONS[a] || '').toLowerCase().includes(query));
        const pages = Math.max(1, Math.ceil(list.length / 5));
        const page = Math.min(this.abilityPage ?? 0, pages - 1);
        this.abilityPage = page;
        if (!list.length) this.addText(500, 300, 'Sin resultados.', { fontSize: '18px', color: '#c5edc4' });
        list.slice(page * 5, page * 5 + 5).forEach((ability, index) => {
            const y = 165 + index * 72;
            this.buildButton(500, y, 700, 42, ability, () => {
                build.ability = ability;
                saveBuild(pokemon);
                this.showBuildEditor();
            }, build.ability === ability);
            this.addText(500, y + 30, ABILITY_DESCRIPTIONS[ability] || '', { fontSize: '12px', color: '#c5edc4', wordWrap: { width: 860 } });
        });
        this.buildButton(345, 525, 135, 34, '← Anterior', () => { this.abilityPage = Math.max(0, page - 1); this.showAbilityEditor(); });
        this.addText(500, 525, (page + 1) + ' / ' + pages, { fontSize: '15px', color: '#f5d982' });
        this.buildButton(655, 525, 135, 34, 'Siguiente →', () => { this.abilityPage = Math.min(pages - 1, page + 1); this.showAbilityEditor(); });
        this.createButton(500, 565, 'VOLVER', () => this.showBuildEditor());
        this.backAction = () => this.showBuildEditor();
    }
};
