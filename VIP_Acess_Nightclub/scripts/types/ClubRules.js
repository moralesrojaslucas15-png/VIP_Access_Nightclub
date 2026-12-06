export class ClubRules
{
    constructor(data)
    {
        this.currentYear = data.config.currentYear;
        this.capacity = data.config.capacity;
        this.phases = data.phases;
        this.phaseIndex = 0;
        this.vipList = [];
    }

    SetPhase(index)
    {
        this.phaseIndex = index;
    }

    GetPhase()
    {
        return this.phases[this.phaseIndex];
    }

    GetPhaseIndexForMinute(minute)
    {
        let index = 0;

        this.phases.forEach((phase, phaseNumber) =>
        {
            if (minute >= phase.startMinute)
            {
                index = phaseNumber;
            }
        });

        return index;
    }

    SetVipList(list)
    {
        this.vipList = list;
    }

    GetRuleTexts()
    {
        const phase = this.GetPhase();

        const texts = [
            `Edad mínima: ${phase.minAge} años (edad = ${this.currentYear} − año de nacimiento).`,
            `El DNI debe estar en vigor (año actual: ${this.currentYear}).`,
            'La foto del DNI debe coincidir con la persona.',
            `Ropa prohibida: ${phase.bannedClothes.join(', ')}.`
        ];

        if (phase.bannedAccessories.length > 0)
        {
            texts.push(`Accesorios prohibidos: ${phase.bannedAccessories.join(', ')}.`);
        }

        texts.push('Clientes borrachos o conflictivos: llama a Seguridad.');
        texts.push('Los VIP de la lista entran gratis. Quien diga ser VIP y no esté en la lista, no entra.');
        texts.push(`Aforo máximo: ${this.capacity}. Con el local completo no entra nadie.`);

        return texts;
    }

    // Returns the correct decision for a client: { decision, reason }
    Validate(client, isFull)
    {
        const phase = this.GetPhase();
        const age = this.currentYear - client.birthYear;

        if (isFull)
        {
            if (client.drunk)
            {
                return { decision: 'security', reason: 'drunk' };
            }

            return { decision: 'deny', reason: 'full' };
        }

        if (client.claimsVip)
        {
            if (this.vipList.includes(client.name))
            {
                return { decision: 'admit', reason: 'vip' };
            }

            return { decision: 'deny', reason: 'fakeVip' };
        }

        if (client.drunk)
        {
            return { decision: 'security', reason: 'drunk' };
        }

        if (age < phase.minAge)
        {
            return { decision: 'deny', reason: 'underage' };
        }

        if (client.expiryYear < this.currentYear)
        {
            return { decision: 'deny', reason: 'expired' };
        }

        if (client.face !== client.dniFace)
        {
            return { decision: 'deny', reason: 'fakePhoto' };
        }

        if (phase.bannedClothes.includes(client.clothing))
        {
            return { decision: 'deny', reason: 'dress' };
        }

        if (phase.bannedAccessories.includes(client.accessory))
        {
            return { decision: 'deny', reason: 'accessory' };
        }

        return { decision: 'admit', reason: 'ok' };
    }
}
