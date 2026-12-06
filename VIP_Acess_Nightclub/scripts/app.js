import { ClubRules } from './types/ClubRules.js';
import { ClientGenerator } from './controllers/ClientGenerator.js';
import { EventController } from './controllers/EventController.js';
import { UIManager } from './controllers/UIManager.js';
import { AudioManager } from './controllers/AudioManager.js';
import { Game } from './controllers/Game.js';

class Main
{
    constructor()
    {
        this.game = null;
    }

    async Initialize()
    {
        const rulesFile = await fetch('./data/rules.json');
        const rulesData = await rulesFile.json();

        const clientsFile = await fetch('./data/clients.json');
        const clientsData = await clientsFile.json();

        const eventsFile = await fetch('./data/events.json');
        const eventsData = await eventsFile.json();

        const rules = new ClubRules(rulesData);
        const generator = new ClientGenerator(clientsData, rules);
        const events = new EventController(eventsData);
        const ui = new UIManager();
        const audio = new AudioManager();

        this.game = new Game(rulesData, rules, generator, events, ui, audio);
        this.game.Initialize();
    }
}

const app = new Main();
app.Initialize();
