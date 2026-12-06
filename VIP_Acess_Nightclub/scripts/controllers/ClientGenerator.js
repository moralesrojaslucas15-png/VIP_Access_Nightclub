import { Client } from '../types/Client.js';

export class ClientGenerator
{
    constructor(data, rules)
    {
        this.data = data;
        this.rules = rules;
    }

    Pick(list)
    {
        return list[Math.floor(Math.random() * list.length)];
    }

    RandomInt(min, max)
    {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    PickVipList(count)
    {
        const shuffled = [...this.data.vipNames].sort(() => Math.random() - 0.5);

        return shuffled.slice(0, count).map((vip) => vip.name);
    }

    // Returns the group (women or men) that owns a face emoji
    GetGroupByFace(face)
    {
        return this.data.women.faces.includes(face) ? this.data.women : this.data.men;
    }

    Generate()
    {
        const phase = this.rules.GetPhase();
        const client = this.CreateValidClient(phase);
        const roll = Math.random();

        if (roll < phase.vipChance)
        {
            this.MakeVip(client);
        }
        else if (roll < phase.vipChance + phase.problemChance)
        {
            this.AddProblem(client, phase);
        }

        return client;
    }

    CreateValidClient(phase)
    {
        const currentYear = this.rules.currentYear;
        const age = phase.minAge + this.RandomInt(0, 20);
        const group = this.Pick([this.data.women, this.data.men]);
        const face = this.Pick(group.faces);
        const wearsAccessory = phase.bannedAccessories.length === 0 && Math.random() < 0.25;

        return new Client({
            name: this.Pick(group.names),
            birthYear: currentYear - age,
            birthDay: this.RandomInt(1, 28),
            birthMonth: this.RandomInt(1, 12),
            face: face,
            dniFace: face,
            expiryYear: currentYear + this.RandomInt(1, 6),
            clothing: this.Pick(group.clothes),
            accessory: wearsAccessory ? this.Pick(this.data.accessories) : 'Ninguno',
            drunk: false,
            claimsVip: false,
            dialogue: this.Pick(this.data.dialogues.normal)
        });
    }

    MakeVip(client)
    {
        const vipName = this.Pick(this.rules.vipList);
        const vip = this.data.vipNames.find((entry) => entry.name === vipName);
        const faces = this.data[vip.gender].faces;

        client.name = vipName;
        client.face = this.Pick(faces);
        client.dniFace = client.face;
        client.clothing = this.Pick(this.data[vip.gender].clothes);
        client.birthYear = this.rules.currentYear - this.RandomInt(25, 50);
        client.accessory = 'Ninguno';
        client.claimsVip = true;
        client.dialogue = this.Pick(this.data.dialogues.vip);
    }

    AddProblem(client, phase)
    {
        // fakePhoto appears three times so forged DNIs are more common
        const problems = ['underage', 'expired', 'fakePhoto', 'fakePhoto', 'fakePhoto', 'dress', 'drunk', 'fakeVip'];

        if (phase.bannedAccessories.length > 0)
        {
            problems.push('accessory');
        }

        const problem = this.Pick(problems);

        switch (problem)
        {
            case 'underage':
                client.birthYear = this.rules.currentYear - (phase.minAge - this.RandomInt(1, 3));
                break;

            case 'expired':
                client.expiryYear = this.rules.currentYear - this.RandomInt(1, 3);
                break;

            case 'fakePhoto':
                client.dniFace = this.Pick(this.GetGroupByFace(client.face).faces.filter((face) => face !== client.face));
                break;

            case 'dress':
                client.clothing = this.Pick(phase.bannedClothes);
                break;

            case 'accessory':
                client.accessory = this.Pick(phase.bannedAccessories);
                break;

            case 'drunk':
                client.drunk = true;
                client.dialogue = this.Pick(this.data.dialogues.drunk);
                break;

            case 'fakeVip':
                client.claimsVip = true;
                client.dialogue = this.Pick(this.data.dialogues.vip);
                break;
        }
    }
}
