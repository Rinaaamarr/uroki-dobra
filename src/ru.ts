// Only for authored copy. Saved answers and free text bypass this formatter.
const lead =
  /(?<![а-яё])(?:в|во|к|ко|с|со|у|о|об|обо|и|а|но|на|по|за|из|от|до|для|без|под|над|при|про|не|ни|или|да|что|как|чтобы|если|из-за|перед|через|между|я|мы|вы|он|ты) (?=[А-ЯЁа-яё«0-9A-Za-z→←])/giu;
export function ru(text: string) {
  return text
    .replace(/(\d)[-—](?=\d)/g, "$1–")
    .replace(/(\d+(?:–\d+)?) (?=класс|минут|мин\.|лет|года|час)/gu, "$1 ")
    .replace(/([А-ЯЁ]\.) (?=[А-ЯЁ])/gu, "$1 ")
    .replace(/ (?=(?:ли|бы|же|б|ж)(?![а-яё])|— )/giu, " ")
    .replace(lead, (part) => part.slice(0, -1) + " ");
}
