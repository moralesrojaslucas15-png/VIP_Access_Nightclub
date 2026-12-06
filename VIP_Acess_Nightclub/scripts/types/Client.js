export class Client
{
    constructor(data)
    {
        this.name = data.name;
        this.birthYear = data.birthYear;
        this.birthDay = data.birthDay;
        this.birthMonth = data.birthMonth;
        this.face = data.face;
        this.dniFace = data.dniFace;
        this.expiryYear = data.expiryYear;
        this.clothing = data.clothing;
        this.accessory = data.accessory;
        this.drunk = data.drunk;
        this.claimsVip = data.claimsVip;
        this.dialogue = data.dialogue;
    }

    GetBirthDateText()
    {
        const day = String(this.birthDay).padStart(2, '0');
        const month = String(this.birthMonth).padStart(2, '0');

        return `${day}/${month}/${this.birthYear}`;
    }
}
