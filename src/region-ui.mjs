import { REGIONS, speciesInRegion } from './data/regions.mjs';
import { POKEMON } from './data/species.mjs';

export const regionUI = {
    showRegionSelection() {
        this.buildPanel('SELECCIÓN DE REGIÓN');
        this.addText(500, 88, 'Elige una generación para ver sus Pokémon.', { fontSize: '16px', color: '#c5edc4' });
        REGIONS.forEach((region, index) => {
            const x = 195 + (index % 3) * 305;
            const y = 160 + Math.floor(index / 3) * 125;
            const count = speciesInRegion(POKEMON, region.generation).length;
            const button = this.addElement(this.add.rectangle(x, y, 280, 105, 0x35566a)
                .setStrokeStyle(2, 0x9bb8c4).setInteractive({ useHandCursor: true }));
            this.addText(x, y - 23, 'GENERACIÓN ' + region.generation, { fontSize: '13px', color: '#c5edc4' });
            this.addText(x, y, region.name, { fontSize: '23px', fontStyle: 'bold', color: '#f5d982' });
            this.addText(x, y + 28, count + ' Pokémon disponibles', { fontSize: '13px' });
            const openRegion = () => {
                this.selectedRegion = region.generation;
                this.pokemonQuery = '';
                this.selectedPokemon = null;
                this.regionListOffset = 0;
                this.showPokemonSelection();
            };
            button.on('pointerdown', openRegion);
            this.registerKeyboardControl({ x, y, width: 280, height: 105, callback: openRegion });
        });
        this.createButton(500, 552, 'VOLVER AL MENÚ', () => this.showMainMenu());
        this.backAction = () => this.showMainMenu();
    }
};
