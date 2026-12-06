export class AudioManager
{
    constructor()
    {
        this.context = null;
    }

    GetContext()
    {
        if (this.context === null)
        {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (this.context.state === 'suspended')
        {
            this.context.resume();
        }

        return this.context;
    }

    PlayTone(frequency, duration, type, volume, delay)
    {
        const context = this.GetContext();
        const start = context.currentTime + delay;
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
    }

    PlayStamp()
    {
        this.PlayTone(120, 0.15, 'square', 0.2, 0);
    }

    PlayError()
    {
        this.PlayTone(150, 0.35, 'sawtooth', 0.2, 0);
    }

    PlayRadio()
    {
        this.PlayTone(900, 0.08, 'square', 0.08, 0);
        this.PlayTone(700, 0.08, 'square', 0.08, 0.12);
        this.PlayTone(1100, 0.12, 'square', 0.08, 0.24);
    }

    PlaySiren()
    {
        this.PlayTone(700, 0.15, 'sawtooth', 0.1, 0);
        this.PlayTone(900, 0.15, 'sawtooth', 0.1, 0.18);
        this.PlayTone(700, 0.15, 'sawtooth', 0.1, 0.36);
        this.PlayTone(900, 0.15, 'sawtooth', 0.1, 0.54);
    }
}
