const BOT_API = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;
const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

async function logToSheets(payload) {
  const url = process.env.SHEETS_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error('Sheets log failed (non-critical):', err);
  }
}

const FREE_LESSONS = [
    { n: 1, title: 'Підлаштування під клієнта. Активне слухання', url: 'https://youtu.be/lcvBUbh8y9g' },
    { n: 2, title: 'Перші 5 хвилин консультації', url: 'https://youtu.be/zz2pAT7aYcg' },
    { n: 3, title: 'Питання, які виявляють сфери роботи', url: 'https://youtu.be/eh2KWi4tLeg' },
    { n: 4, title: 'Невербальні реакції клієнта', url: 'https://youtu.be/g62O_GiOdlo' },
];

async function send(chat_id, text, extra = {}) {
    await fetch(`${BOT_API}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text, parse_mode: 'Markdown', ...extra }),
    });
}

// Escape Markdown special chars in user-provided content
function esc(str) {
    return String(str ?? '').replace(/[_*`[]/g, '\\$&');
}

async function answerCallback(callback_query_id, text = '') {
    await fetch(`${BOT_API}/answerCallbackQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callback_query_id, text }),
    });
}

const PROGRAM = [
    "Базові принципи та схема сесії. Терапевтичний альянс Бордена",
    "Встановлення контакту. Ефект хамелеона та активне слухання",
    "Виявлення суті запиту. Емоційний маркер та контрперенесення",
    "Другий план, вторинна вигода та 3 рівні переконань (Бек, Янг)",
    "Практикум блоку 1: 6 вправ («Схема за реченнями», «Ціна і захист» тощо)",
    "Формування образу бажаного результату (ACT, цінності)",
    "Рівні корекційної роботи: поведінка, Бандура, Елліс, Франкл",
    "Сократівські запитання: когнітивне дистанціювання та 6 типів питань",
    "КПТ-модель ABC/ABCDE, трикутник думок і психоедукація",
    "8 когнітивних спотворень та алгоритм їх виявлення",
    "КПТ-оцінка: первинне діагностичне інтерв'ю (8 блоків)",
    "Концептуалізація випадку (5P) та симптоми-мішені",
    "Когнітивні техніки (ч. 1): бланк аналізу думок DTP (6 колонок), декатастрофізація",
    "Когнітивні техніки (ч. 2): реатрибуція («пиріг»), релабелінг",
    "Поведінкові техніки (ч. 1): активація, релаксація, градуйовані завдання",
    "Поведінкові техніки (ч. 2): десенсибілізація, експозиції in vivo та інтероцептивна",
    "Шкали в КПТ: калібрування якірних точок (дистрес, загроза, самоефективність)",
    "Структура сесії, алгоритми ведення, запобігання рецидивам та контекст",
    "Розлади особистості (DSM-5/МКХ-11) та Схема-терапія Янга",
    "Межовий розлад особистості (МРО) та навички DBT Лайнен",
    "Нарцисичний розлад особистості (грандіозний та уразливий типи)",
    "Уникаючий і залежний розлади особистості (Кластер C)",
    "Обсесивно-компульсивний розлад особистості (ОКРО) проти ОКР",
    "Кластер A: параноїдний, шизоїдний, шизотиповий розлади",
    "Антисоціальний та гістріонний розлади особистості",
    "КПТ при депресії (тріада Бека, поведінкова активація, MBCT)",
    "КПТ при тривожних розладах (ГТР, модель Кларка-Веллса)",
    "КПТ при панічному розладі та фобіях (інтероцептивна експозиція)",
    "КПТ при ОКР (методика ERP — експозиція з попередженням реакції)",
    "КПТ при ПТСР (методика Фоа) та оцінка безпеки й ризиків",
    "Самодопомога терапевта, супервізія та завершення курсу"
];

function mainMenu() {
    return {
        inline_keyboard: [
            [{ text: '🎬 Перші 4 безкоштовні уроки', callback_data: 'free_lessons' }],
            [{ text: '📋 Програма курсу (31 модуль)', callback_data: 'program'      }],
            [{ text: '💬 Задати питання тренеру',    callback_data: 'ask_trainer'  }],
            [{ text: '📝 Розказати про себе',         callback_data: 'about_me'    }],
        ],
    };
}

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).end();

    const update = req.body ?? {};

    // ── Callback query (inline button press) ────────────────────────────────
    if (update.callback_query) {
        const { id, data, from, message } = update.callback_query;
        const chatId = message.chat.id;

        await answerCallback(id);

        if (data === 'program') {
            const list = PROGRAM.map((t, i) => `${String(i + 1).padStart(2, '0')}. ${t}`).join('\n');
            await send(chatId,
                `📋 *Програма курсу — 31 модуль:*\n\n${list}\n\n` +
                `Хочете дізнатися більше або записатися? 👇`,
                { reply_markup: mainMenu() }
            );
        }

        if (data === 'free_lessons') {
            const lessonsText = FREE_LESSONS
                .map(l => `*${l.n}.* [${l.title}](${l.url})`)
                .join('\n');
            await send(chatId,
                `🎬 *Перші 4 безкоштовні уроки курсу:*\n\n${lessonsText}\n\n` +
                `Якщо виникнуть питання — натисніть кнопку нижче 👇`,
                { reply_markup: mainMenu() }
            );
        }

        if (data === 'ask_trainer') {
            await send(chatId,
                `💬 *Задати питання тренеру*\n\n` +
                `Напишіть ваше запитання наступним повідомленням — і ми передамо його тренеру. ` +
                `Відповідь надійде особисто вам.`,
                { reply_markup: { force_reply: true, input_field_placeholder: 'Ваше запитання...' } }
            );
        }

        if (data === 'about_me') {
            await send(chatId,
                `📝 *Розкажіть про себе*\n\n` +
                `Щоб тренер міг підготуватися до розмови з вами, надішліть коротку інформацію ` +
                `у довільній формі або за шаблоном:\n\n` +
                `▸ *Ім'я:*\n` +
                `▸ *Вік:*\n` +
                `▸ *Освіта / досвід у психології:*\n` +
                `▸ *Чому хочете пройти курс:*\n` +
                `▸ *Очікування від навчання:*`,
                { reply_markup: { force_reply: true, input_field_placeholder: 'Ваша відповідь...' } }
            );
        }

        return res.status(200).end();
    }

    // ── Regular message ──────────────────────────────────────────────────────
    const message = update.message;
    if (!message?.text) return res.status(200).end();

    const chatId = message.chat.id;
    const text   = message.text.trim();
    const name   = message.from?.first_name ?? 'Користувач';

    // /start (with optional deep link param)
    if (text.startsWith('/start')) {
        const param = text.split(' ')[1]; // e.g. /start program

        if (param === 'program') {
            const list = PROGRAM.map((t, i) => `${String(i + 1).padStart(2, '0')}. ${t}`).join('\n');
            await send(chatId,
                `📋 *Програма курсу — 31 модуль:*\n\n${list}\n\n` +
                `Щоб записатися або задати питання — оберіть нижче 👇`,
                { reply_markup: mainMenu() }
            );
            return res.status(200).end();
        }

        if (param === 'lessons') {
            const lessonsText = FREE_LESSONS.map(l => `*${l.n}.* [${l.title}](${l.url})`).join('\n');
            await send(chatId,
                `🎬 *Перші 4 безкоштовні уроки курсу:*\n\n${lessonsText}\n\n` +
                `Якщо виникнуть питання — натисніть кнопку нижче 👇`,
                { reply_markup: mainMenu() }
            );
            return res.status(200).end();
        }

        if (param === 'ask_trainer') {
            await send(chatId,
                `💬 *Задати питання тренеру*\n\n` +
                `Напишіть ваше запитання наступним повідомленням — тренер відповість особисто.`,
                { reply_markup: { force_reply: true, input_field_placeholder: 'Ваше запитання...' } }
            );
            return res.status(200).end();
        }

        // Default /start — welcome message + CRM notification to admin
        const username = message.from?.username ? `@${message.from.username}` : '—';
        const crmText = [
            '🤖 Новий користувач бота',
            `👤 Ім'я: ${name}`,
            `✈️ Telegram: ${username}`,
            `🆔 Chat ID: \`${chatId}\``,
            `🕐 ${new Date().toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv' })}`
        ].join('\n');
        await send(ADMIN_CHAT_ID, crmText);
        await send(chatId,
            `👋 *Привіт, ${name}!*\n\n` +
            `Вітаємо в боті *Школи психологічного консультування* — авторського 6-місячного курсу ` +
            `від теорії до впевненої приватної практики.\n\n` +
            `Оберіть, що вас цікавить 👇`,
            { reply_markup: mainMenu() }
        );
        return res.status(200).end();
    }

    // /chatid
    if (text.startsWith('/chatid')) {
        await send(chatId, `Ваш Chat ID: \`${chatId}\``);
        return res.status(200).end();
    }

    // Відповідь адміна через reply на повідомлення бота в групі
    if (String(chatId) === String(ADMIN_CHAT_ID)) {
        if (message.reply_to_message) {
            const replyTo = message.reply_to_message;
            const match   = replyTo.text?.match(/🆔\s*`?(-?\d+)`?/);
            const target  = match?.[1];

            if (target) {
                await send(target,
                    `💬 *Відповідь тренера:*\n\n${esc(text)}`,
                    { reply_markup: mainMenu() }
                );
                // Залишаємо коротке підтвердження в групі
                await send(chatId, `✅ Відповідь надіслано користувачеві ${target}`);
            }
        }
        // ВАЖЛИВО: Перериваємо виконання, щоб повідомлення з адмін-чату не йшло далі в "forward to admin"
        return res.status(200).end();
    }

    // Будь-яке інше повідомлення (з приватного чату користувача) — пересилаємо в адмін-групу
    if (ADMIN_CHAT_ID) {
        const username = message.from?.username ? `@${esc(message.from.username)}` : '—';
        const forwardText =
            `📩 *Повідомлення від користувача*\n\n` +
            `👤 ${esc(name)} (${username})\n` +
            `🆔 \`${chatId}\`\n\n` +
            `💬 ${esc(text)}`;
        
        await send(ADMIN_CHAT_ID, forwardText);

        await send(chatId,
            `✅ Ваше повідомлення отримано! Тренер відповість вам найближчим часом.\n\n` +
            `Поки що ви можете переглянути безкоштовні уроки 👇`,
            { reply_markup: mainMenu() }
        );
    }

    return res.status(200).end();
}
