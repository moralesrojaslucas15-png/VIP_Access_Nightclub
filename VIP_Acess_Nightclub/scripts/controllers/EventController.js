export class EventController
{
    constructor(data)
    {
        this.config = data.config;
        this.events = data.events;
        this.nextEventSecond = this.config.firstEventSecond;
        this.lastEventId = '';
    }

    Reset()
    {
        this.nextEventSecond = this.config.firstEventSecond;
        this.lastEventId = '';
    }

    ShouldTrigger(elapsedSeconds)
    {
        return elapsedSeconds >= this.nextEventSecond;
    }

    ScheduleNext(elapsedSeconds)
    {
        const gap = this.config.minGap + Math.floor(Math.random() * (this.config.maxGap - this.config.minGap + 1));

        this.nextEventSecond = elapsedSeconds + gap;
    }

    GetEvent(id)
    {
        return this.events.find((event) => event.id === id);
    }

    PickRandomEvent()
    {
        const candidates = this.events.filter((event) => event.trigger === 'random' && event.id !== this.lastEventId);
        const event = candidates[Math.floor(Math.random() * candidates.length)];

        this.lastEventId = event.id;

        return event;
    }

    // Chance that a drunk client does not obey Security
    ShouldResist()
    {
        return Math.random() < this.config.resistChance;
    }

    PickResult(option)
    {
        let roll = Math.random();

        for (const result of option.results)
        {
            if (roll < result.chance)
            {
                return result;
            }

            roll -= result.chance;
        }

        return option.results[option.results.length - 1];
    }
}
