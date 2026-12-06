export class UIManager
{
    constructor()
    {
        // HUD
        this.clock = document.getElementById('clock');
        this.reputationFill = document.getElementById('reputation-fill');
        this.reputationText = document.getElementById('reputation-text');
        this.occupancyText = document.getElementById('occupancy');
        this.moneyText = document.getElementById('money');
        this.walkie = document.getElementById('walkie');

        // Client
        this.clientCard = document.getElementById('client-card');
        this.clientFace = document.getElementById('client-face');
        this.clientName = document.getElementById('client-name');
        this.clientLook = document.getElementById('client-look');
        this.clientDialogue = document.getElementById('client-dialogue');
        this.stamp = document.getElementById('stamp');
        this.feedback = document.getElementById('feedback');

        // Events
        this.eventPanel = document.getElementById('event-panel');
        this.eventTitle = document.getElementById('event-title');
        this.eventText = document.getElementById('event-text');
        this.eventOptions = document.getElementById('event-options');
        this.decisionButtons = document.getElementById('decision-buttons');

        // Buttons
        this.admitButton = document.getElementById('btn-admit');
        this.denyButton = document.getElementById('btn-deny');
        this.securityButton = document.getElementById('btn-security');
        this.dniButton = document.getElementById('btn-dni');

        // DNI
        this.dniPlaceholder = document.getElementById('dni-placeholder');
        this.dniCard = document.getElementById('dni-card');
        this.dniFace = document.getElementById('dni-face');
        this.dniName = document.getElementById('dni-name');
        this.dniBirth = document.getElementById('dni-birth');
        this.dniExpiry = document.getElementById('dni-expiry');

        // Clipboard
        this.tabRules = document.getElementById('tab-rules');
        this.tabVip = document.getElementById('tab-vip');
        this.rulesList = document.getElementById('rules-list');
        this.vipList = document.getElementById('vip-list');

        // Modal
        this.modal = document.getElementById('screen-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.modalText = document.getElementById('modal-text');
        this.modalPrimary = document.getElementById('modal-primary');
        this.modalSecondary = document.getElementById('modal-secondary');
        this.primaryAction = null;
        this.secondaryAction = null;

        this.modalPrimary.addEventListener('click', () =>
        {
            if (this.primaryAction)
            {
                this.primaryAction();
            }
        });

        this.modalSecondary.addEventListener('click', () =>
        {
            if (this.secondaryAction)
            {
                this.secondaryAction();
            }
        });

        this.tabRules.addEventListener('click', () =>
        {
            this.SwitchTab('rules');
        });

        this.tabVip.addEventListener('click', () =>
        {
            this.SwitchTab('vip');
        });
    }

    UpdateHud(clockText, reputation, occupancy, capacity, money)
    {
        this.clock.textContent = clockText;
        this.reputationFill.style.width = `${reputation}%`;
        this.reputationFill.classList.toggle('low', reputation <= 30);
        this.reputationText.textContent = `${reputation}%`;
        this.occupancyText.textContent = occupancy >= capacity ? `${occupancy} / ${capacity} COMPLETO` : `${occupancy} / ${capacity}`;
        this.moneyText.textContent = `${money} €`;
    }

    ShowClient(client)
    {
        this.clientFace.textContent = client.face;
        this.clientName.textContent = client.name;
        this.clientLook.textContent = `Viste: ${client.clothing} · Accesorio: ${client.accessory}`;
        this.clientDialogue.textContent = `“${client.dialogue}”`;

        this.dniFace.textContent = client.dniFace;
        this.dniName.textContent = client.name;
        this.dniBirth.textContent = client.GetBirthDateText();
        this.dniExpiry.textContent = client.expiryYear;

        this.stamp.className = 'stamp';
        this.CloseDni();
        this.PlayCardAnimation('enter');
    }

    PlayCardAnimation(animation)
    {
        this.clientCard.classList.remove('enter', 'leave-right', 'leave-left');
        void this.clientCard.offsetWidth; // restarts the CSS animation
        this.clientCard.classList.add(animation);
    }

    ShowDecision(decision)
    {
        const texts = { admit: 'ADMITIDO', deny: 'DENEGADO', security: 'SEGURIDAD' };

        this.stamp.textContent = texts[decision];
        this.stamp.className = 'stamp';
        void this.stamp.offsetWidth;
        this.stamp.className = `stamp show ${decision}`;

        this.PlayCardAnimation(decision === 'admit' ? 'leave-right' : 'leave-left');
    }

    ShowFeedback(text, isGood)
    {
        this.feedback.textContent = text;
        this.feedback.className = isGood ? 'feedback good' : 'feedback bad';
    }

    ToggleDni()
    {
        if (this.dniCard.classList.contains('hidden'))
        {
            this.dniCard.classList.remove('hidden');
            this.dniPlaceholder.classList.add('hidden');
        }
        else
        {
            this.CloseDni();
        }
    }

    CloseDni()
    {
        this.dniCard.classList.add('hidden');
        this.dniPlaceholder.classList.remove('hidden');
    }

    SwitchTab(tab)
    {
        const showRules = tab === 'rules';

        this.tabRules.classList.toggle('active', showRules);
        this.tabVip.classList.toggle('active', !showRules);
        this.rulesList.classList.toggle('hidden', !showRules);
        this.vipList.classList.toggle('hidden', showRules);
    }

    FillList(list, texts)
    {
        list.innerHTML = '';

        texts.forEach((text) =>
        {
            const item = document.createElement('li');
            item.textContent = text;
            list.appendChild(item);
        });
    }

    ShowRules(texts)
    {
        this.FillList(this.rulesList, texts);
    }

    ShowVipList(names)
    {
        this.FillList(this.vipList, names);
    }

    ShowEvent(event, onChoose)
    {
        this.eventTitle.textContent = event.title;
        this.eventText.textContent = event.text;
        this.eventOptions.innerHTML = '';

        event.options.forEach((option, index) =>
        {
            const button = document.createElement('button');
            button.type = 'button';
            button.classList.add('btn', 'event-option');
            button.textContent = `${index + 1}. ${option.label}`;

            button.addEventListener('click', () =>
            {
                onChoose(index);
            });

            this.eventOptions.appendChild(button);
        });

        this.clientCard.classList.add('hidden');
        this.decisionButtons.classList.add('hidden');
        this.eventPanel.classList.remove('hidden');
    }

    HideEvent()
    {
        this.eventPanel.classList.add('hidden');
        this.clientCard.classList.remove('hidden');
        this.decisionButtons.classList.remove('hidden');
    }

    ShowWalkie(message)
    {
        this.walkie.textContent = `📻 ${message}`;
        this.walkie.classList.remove('alert');
        void this.walkie.offsetWidth;
        this.walkie.classList.add('alert');
    }

    ShowModal(title, text, primaryText, primaryAction, secondaryText, secondaryAction)
    {
        this.modalTitle.textContent = title;
        this.modalText.textContent = text;
        this.modalPrimary.textContent = primaryText;
        this.primaryAction = primaryAction;

        if (secondaryText)
        {
            this.modalSecondary.textContent = secondaryText;
            this.modalSecondary.classList.remove('hidden');
        }
        else
        {
            this.modalSecondary.classList.add('hidden');
        }

        this.secondaryAction = secondaryAction;
        this.modal.classList.remove('hidden');
    }

    HideModal()
    {
        this.modal.classList.add('hidden');
    }
}
