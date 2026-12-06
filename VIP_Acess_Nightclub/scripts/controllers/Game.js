export class Game
{
    constructor(data, rules, generator, events, ui, audio)
    {
        this.config = data.config;
        this.outcomes = data.outcomes;
        this.reasons = data.reasons;

        this.rules = rules;
        this.generator = generator;
        this.events = events;
        this.ui = ui;
        this.audio = audio;

        this.state = 'menu'; // menu, playing, paused, ended
        this.timer = null;
        this.nextClientTimeout = null;

        this.ResetValues();
    }

    ResetValues()
    {
        clearInterval(this.timer);
        clearTimeout(this.nextClientTimeout);

        this.money = 0;
        this.reputation = this.config.startReputation;
        this.occupancy = 0;
        this.elapsedSeconds = 0;
        this.phaseIndex = -1;
        this.currentClient = null;
        this.waiting = false;

        this.eventActive = false;
        this.currentEvent = null;
        this.pendingEvent = null;
        this.events.Reset();
    }

    Initialize()
    {
        this.ui.admitButton.addEventListener('click', () =>
        {
            this.Decide('admit');
        });

        this.ui.denyButton.addEventListener('click', () =>
        {
            this.Decide('deny');
        });

        this.ui.securityButton.addEventListener('click', () =>
        {
            this.Decide('security');
        });

        this.ui.dniButton.addEventListener('click', () =>
        {
            this.ToggleDni();
        });

        document.addEventListener('keydown', (event) =>
        {
            this.OnKeyDown(event);
        });

        this.UpdateHud();
        this.ui.ShowRules(this.rules.GetRuleTexts());

        const text = 'Eres el portero de una discoteca exclusiva. Revisa el DNI, la vestimenta y el estado de cada cliente y aplica las reglas del jefe.\n\n'
            + 'D / → : Admitir\nA / ← : Denegar\nS / ↓ : Llamar a Seguridad\nEspacio : Ver / cerrar DNI\nEsc : Pausa\n\n'
            + 'A veces ocurrirán sucesos en la discoteca (peleas, sobornos...). Elige qué hacer con el ratón o con las teclas 1, 2 y 3.\n\n'
            + `Objetivo: llega a las 04:30 con la reputación por encima de 0% y al menos ${this.config.goalMoney} € en caja.`;

        this.ui.ShowModal('VIP Access: Nightclub Bouncer', text, 'Comenzar Turno', () =>
        {
            this.Start();
        }, null, null);
    }

    Start()
    {
        this.ResetValues();
        this.rules.SetVipList(this.generator.PickVipList(5));
        this.ui.ShowVipList(this.rules.vipList);
        this.ui.ShowFeedback('', true);
        this.ui.HideEvent();
        this.ui.HideModal();

        this.state = 'playing';
        this.StartPhase(0);
        this.UpdateHud();

        this.timer = setInterval(() =>
        {
            this.Tick();
        }, 1000);

        this.NextClient();
    }

    StartPhase(index)
    {
        this.phaseIndex = index;
        this.rules.SetPhase(index);

        this.ui.ShowRules(this.rules.GetRuleTexts());
        this.ui.SwitchTab('rules');
        this.ui.ShowWalkie(this.rules.GetPhase().message);
        this.audio.PlayRadio();
    }

    Tick()
    {
        this.elapsedSeconds += 1;

        const minutes = this.GetMinutes();
        const index = this.rules.GetPhaseIndexForMinute(minutes);

        if (index !== this.phaseIndex)
        {
            this.StartPhase(index);
        }

        this.UpdateHud();

        if (minutes >= this.config.nightMinutes)
        {
            this.End();
            return;
        }

        const canStartEvent = !this.eventActive && !this.waiting && this.currentClient !== null;

        if (canStartEvent && this.events.ShouldTrigger(this.elapsedSeconds))
        {
            this.StartEvent(this.events.PickRandomEvent());
        }
    }

    GetMinutes()
    {
        const minutes = this.elapsedSeconds * this.config.nightMinutes / this.config.realSeconds;

        return Math.min(this.config.nightMinutes, minutes);
    }

    GetClockText()
    {
        const minutes = Math.floor(this.GetMinutes());
        const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
        const rest = String(minutes % 60).padStart(2, '0');

        return `${hours}:${rest}`;
    }

    UpdateHud()
    {
        this.ui.UpdateHud(this.GetClockText(), this.reputation, this.occupancy, this.config.capacity, this.money);
    }

    ApplyOutcome(outcome)
    {
        this.money += outcome.money;
        this.reputation = Math.min(100, Math.max(0, this.reputation + outcome.reputation));
    }

    GetChangeText(outcome)
    {
        const moneyText = outcome.money !== 0 ? `${outcome.money > 0 ? '+' : ''}${outcome.money} € · ` : '';

        return `${moneyText}${outcome.reputation > 0 ? '+' : ''}${outcome.reputation}% reputación`;
    }

    NextClient()
    {
        this.currentClient = this.generator.Generate();
        this.ui.ShowClient(this.currentClient);
    }

    ToggleDni()
    {
        if (this.state === 'playing' && this.currentClient !== null && !this.eventActive)
        {
            this.ui.ToggleDni();
        }
    }

    Decide(decision)
    {
        if (this.state !== 'playing' || this.waiting || this.eventActive || this.currentClient === null)
        {
            return;
        }

        const isFull = this.occupancy >= this.config.capacity;
        const result = this.rules.Validate(this.currentClient, isFull);
        const outcome = this.outcomes[this.GetOutcomeKey(decision, result)];
        const isGood = outcome.reputation > 0;

        this.ApplyOutcome(outcome);

        if (decision === 'admit')
        {
            this.occupancy += 1;
        }

        // A drunk client may refuse to leave and cause an event
        if (decision === 'security' && result.decision === 'security' && this.events.ShouldResist())
        {
            this.pendingEvent = 'drunkResists';
        }

        this.ui.ShowDecision(decision);
        this.ui.ShowFeedback(`${outcome.text} ${this.reasons[result.reason]} (${this.GetChangeText(outcome)})`, isGood);
        this.UpdateHud();

        this.audio.PlayStamp();

        if (!isGood)
        {
            this.audio.PlayError();
        }

        this.waiting = true;
        this.nextClientTimeout = setTimeout(() =>
        {
            this.AfterDecision();
        }, this.config.nextClientDelay);
    }

    AfterDecision()
    {
        this.waiting = false;
        this.currentClient = null;

        if (this.reputation <= 0)
        {
            this.End();
            return;
        }

        if (this.state !== 'playing')
        {
            return;
        }

        if (this.pendingEvent !== null)
        {
            const event = this.events.GetEvent(this.pendingEvent);
            this.pendingEvent = null;
            this.StartEvent(event);
            return;
        }

        this.NextClient();
    }

    StartEvent(event)
    {
        this.eventActive = true;
        this.currentEvent = event;

        this.ui.CloseDni();
        this.ui.ShowEvent(event, (index) =>
        {
            this.ChooseEventOption(index);
        });

        this.audio.PlaySiren();
    }

    ChooseEventOption(index)
    {
        if (this.state !== 'playing' || !this.eventActive)
        {
            return;
        }

        const option = this.currentEvent.options[index];

        if (!option)
        {
            return;
        }

        const result = this.events.PickResult(option);

        this.ApplyOutcome(result);
        this.eventActive = false;
        this.currentEvent = null;
        this.events.ScheduleNext(this.elapsedSeconds);

        this.ui.HideEvent();
        this.ui.ShowFeedback(`${result.text} (${this.GetChangeText(result)})`, result.reputation > 0);
        this.UpdateHud();

        this.audio.PlayStamp();

        if (result.reputation <= 0)
        {
            this.audio.PlayError();
        }

        if (this.reputation <= 0)
        {
            this.End();
            return;
        }

        if (this.currentClient === null)
        {
            this.NextClient();
        }
    }

    GetOutcomeKey(decision, result)
    {
        if (decision === result.decision)
        {
            if (result.reason === 'vip')
            {
                return 'correctVip';
            }

            if (decision === 'admit')
            {
                return 'correctAdmit';
            }

            if (decision === 'deny')
            {
                return 'correctDeny';
            }

            return 'correctSecurity';
        }

        if (decision === 'admit')
        {
            if (result.reason === 'underage')
            {
                return 'admitUnderage';
            }

            if (result.reason === 'drunk')
            {
                return 'admitDrunk';
            }

            return 'admitInvalid';
        }

        if (decision === 'security')
        {
            return 'wrongSecurity';
        }

        if (result.reason === 'vip')
        {
            return 'deniedVip';
        }

        if (result.reason === 'drunk')
        {
            return 'deniedDrunk';
        }

        return 'deniedValid';
    }

    OnKeyDown(event)
    {
        const key = event.key.toLowerCase();

        if (key === 'escape')
        {
            if (this.state === 'playing')
            {
                this.Pause();
            }
            else if (this.state === 'paused')
            {
                this.Resume();
            }

            return;
        }

        if (this.state !== 'playing')
        {
            return;
        }

        // While an event is open, only the number keys work
        if (this.eventActive)
        {
            if (['1', '2', '3'].includes(key))
            {
                event.preventDefault();
                this.ChooseEventOption(Number(key) - 1);
            }

            return;
        }

        const validKeys = ['d', 'arrowright', 'a', 'arrowleft', ' ', 's', 'arrowdown'];

        if (!validKeys.includes(key))
        {
            return;
        }

        event.preventDefault();

        // Avoids a focused button reacting to the Space key too
        if (document.activeElement)
        {
            document.activeElement.blur();
        }

        if (key === 'd' || key === 'arrowright')
        {
            this.Decide('admit');
        }
        else if (key === 'a' || key === 'arrowleft')
        {
            this.Decide('deny');
        }
        else if (key === 's' || key === 'arrowdown')
        {
            this.Decide('security');
        }
        else
        {
            this.ToggleDni();
        }
    }

    Pause()
    {
        if (this.state !== 'playing' || this.waiting)
        {
            return;
        }

        this.state = 'paused';
        clearInterval(this.timer);

        this.ui.ShowModal('Pausa', 'El reloj de la noche está detenido.', 'Continuar', () =>
        {
            this.Resume();
        }, 'Reiniciar turno', () =>
        {
            this.Start();
        });
    }

    Resume()
    {
        this.state = 'playing';
        this.ui.HideModal();

        this.timer = setInterval(() =>
        {
            this.Tick();
        }, 1000);
    }

    End()
    {
        this.state = 'ended';
        clearInterval(this.timer);
        clearTimeout(this.nextClientTimeout);

        const goal = this.config.goalMoney;
        const summary = `Caja: ${this.money} € (objetivo: ${goal} €)\nReputación: ${this.reputation}%\nAforo: ${this.occupancy} / ${this.config.capacity}`;
        let title = '';
        let text = '';

        if (this.reputation <= 0)
        {
            title = 'Despedido';
            text = 'Tu reputación ha llegado al 0%. El jefe te ha puesto de patitas en la calle.';
        }
        else if (this.money >= goal)
        {
            title = '¡Turno completado!';
            text = 'Has llegado a las 04:30 y superado el objetivo de recaudación. ¡Buen trabajo!';
        }
        else
        {
            title = 'Objetivo no alcanzado';
            text = 'Has aguantado hasta las 04:30, pero la caja no llega al mínimo.';
        }

        this.ui.ShowModal(title, `${text}\n\n${summary}`, 'Jugar de nuevo', () =>
        {
            this.Start();
        }, null, null);
    }
}
