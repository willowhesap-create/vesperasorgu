const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    Events
} = require('discord.js');
const axios = require('axios');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const bootTime = new Date(); 
const SERVER_IP      = process.env.SERVER_IP;
const SERVER_PORT    = process.env.SERVER_PORT ?? '30120';
const SERVER_LABEL   = process.env.SERVER_LABEL ?? 'Sunucu';
const LOG_CHANNEL_ID = process.env.LOG_CHANNEL_ID;

// Doğrudan IP:PORT üzerinden sorgu adresleri
const PLAYERS_API    = `http://${SERVER_IP}:${SERVER_PORT}/players.json`;
const DYNAMIC_API    = `http://${SERVER_IP}:${SERVER_PORT}/dynamic.json`;
const INFO_API       = `http://${SERVER_IP}:${SERVER_PORT}/info.json`;

const COLOR_GOLD   = 0xC9A84C;
const COLOR_RED    = 0xD4380D;
const COLOR_LOG    = 0x1a1a2e;
const COLOR_PANEL  = 0x2C3E50;
const COLOR_GREEN  = 0x2ECC71;

// ─────────────────────────────────────────
client.once(Events.ClientReady, () => {
    console.log(`✅ Bot Aktif: ${client.user.tag}`);
    
    const restartSaati = bootTime.getHours().toString().padStart(2, '0') + ":" + 
                         bootTime.getMinutes().toString().padStart(2, '0');

    client.user.setPresence({
        activities: [{ name: `.gg/conways| Son Res: ${restartSaati}` }],
        status: 'online',
    });
});

// ─────────────────────────────────────────
//  Komut Dinleyicisi
// ─────────────────────────────────────────
client.on(Events.MessageCreate, async message => {
    if (message.author.bot) return;

    // !idsorgu - Panel Gönder
    if (message.content.toLowerCase().startsWith('!idsorgu')) {
        const panelEmbed = new EmbedBuilder()
            .setColor(COLOR_PANEL)
            .setAuthor({
                name: 'Conways #Kingdom',
                iconURL: 'https://cdn.discordapp.com/emojis/1509220458170421399.webp?size=96&animated=false'
            })
            .setTitle('<:conway:1509220458170421399> Oyuncu Sorgu Paneli')
            .setDescription(
                '<a:pikahi:1509222623349964852>  Aşağıdaki butonlardan birini seçin.\n\n' +
                '**<:id:1509214302102487181> ID Sorgu**\n' +
                '> Sunucu ID numarasıyla oyuncu ara\n\n' +
                '**<:isim:1509214322537005291> İsim Sorgu**\n' +
                '> Oyuncu adıyla arama yap\n\n' +
                '**<a:dudurm:1509214295643394068> Sunucu Durumu**\n' +
                '> Anlık sunucu bilgilerini görüntüle\n\n' +
                '**<:leader:1509221925409390792> Ekip Sıralaması**\n' +
                '> Sunucudaki En Aktif Ekipleri Sıralar'
            )
            .setFooter({ text: 'Conways #Kingdom 𝐈̇𝐃 𝐒𝖝𝐑𝐆𝐔 𝗕𝗢𝗧𝗨' })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('panel_id_sorgu').setLabel('ID Sorgu').setEmoji("<:id:1509214302102487181>").setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('panel_isim_sorgu').setLabel(' Isim Sorgu').setEmoji('<:isim:1509214322537005291>').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('panel_sunucu_durumu').setLabel('Sunucu Durumu').setEmoji("<:sunucu:1509214326899212428>").setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('panel_ekip_siralama').setLabel('Ekip Sıralaması').setEmoji("<:leader:1509221925409390792>").setStyle(ButtonStyle.Danger)
        );

        return message.channel.send({ embeds: [panelEmbed], components: [row] });
    }

    // !durum [mesaj]
    if (message.content.toLowerCase().startsWith('!durum ')) {
        const yeniMesaj = message.content.slice(7).trim();
        if (!yeniMesaj) return message.reply('❌ Bir durum mesajı girmelisin!');
        client.user.setActivity(yeniMesaj);
        return message.reply(`✅ Botun durumu şu şekilde güncellendi: **${yeniMesaj}**`);
    }

    // !durum2 [tip]
    if (message.content.toLowerCase().startsWith('!durum2 ')) {
        const arg = message.content.slice(8).toLowerCase().trim();
        const durumlar = { 'aktif': 'online', 'rahatsızetme': 'dnd', 'uyku': 'idle', 'görünmez': 'invisible' };
        const secilen = durumlar[arg];

        if (!secilen) return message.reply('❌ Geçersiz tip! Kullanabileceklerin: `aktif`, `rahatsızetme`, `uyku`, `görünmez`');

        client.user.setPresence({ status: secilen, activities: client.user.presence.activities });
        return message.reply(`✅ Botun çevrimiçi simgesi **${arg}** olarak güncellendi.`);
    }

    // !mesaj
    if (message.content.toLowerCase().startsWith('!mesaj ')) {
        const icerik = message.content.slice(7).trim();
        if (!icerik) return message.reply('❌ Gönderilecek bir mesaj yazmalısın!');
        await message.delete().catch(() => {}); 
        return message.channel.send(icerik);
    }

    // !duyuru
    if (message.content.toLowerCase().startsWith('!duyuru ')) {
        const icerik = message.content.slice(8).trim();
        if (!icerik) return message.reply('❌ Duyuru içeriği girmelisin!');
        await message.delete().catch(() => {});

        const duyuruEmbed = new EmbedBuilder()
            .setColor(0xC9A84C) 
            .setAuthor({ name: '.gg/conways', iconURL: 'https://cdn.discordapp.com/emojis/1490815585192251544.webp?size=96' })
            .setDescription(`\n${icerik}\n`)
            .setFooter({ text: `${message.author.tag} tarafından yayınlandı.`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        return message.channel.send({ embeds: [duyuruEmbed] });
    }

    // !uptime
    if (message.content.toLowerCase() === '!uptime') {
        const uptime = process.uptime();
        const saat = Math.floor(uptime / 3600);
        const dakika = Math.floor((uptime % 3600) / 60);
        return message.reply(` Bot **${saat} saat, ${dakika} dakikadır** kesintisiz çalışıyor.`);
    }
});

// ─────────────────────────────────────────
//  Buton + Modal Etkileşimleri
// ─────────────────────────────────────────
client.on(Events.InteractionCreate, async interaction => {
    if (!SERVER_IP) {
        if (interaction.isRepliable()) return interaction.reply({ content: '❌ .env dosyasında SERVER_IP tanımlanmamış!', flags: [64] });
        return;
    }

    const replyOptions = { flags: [64] };

    if (interaction.isButton()) {
        if (interaction.customId === 'panel_id_sorgu') {
            const modal = new ModalBuilder().setCustomId('modal_id_sorgu').setTitle('ID ile Oyuncu Sorgula');
            modal.addComponents(new ActionRowBuilder().addComponents(
                new TextInputBuilder().setCustomId('sorgu_deger').setLabel('Sunucu ID Gir').setPlaceholder('Ornek: 599').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(6)
            ));
            return interaction.showModal(modal);
        }

        if (interaction.customId === 'panel_isim_sorgu') {
            const modal = new ModalBuilder().setCustomId('modal_isim_sorgu').setTitle('Isim ile Oyuncu Sorgula');
            modal.addComponents(new ActionRowBuilder().addComponents(
                new TextInputBuilder().setCustomId('sorgu_deger').setLabel('Oyuncu Adi Gir').setPlaceholder('Ornek: Conways Flexer').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(50)
            ));
            return interaction.showModal(modal);
        }

        if (interaction.customId === 'panel_sunucu_durumu') {
            await interaction.deferReply(replyOptions);
            try {
                // dynamic.json ve info.json verilerini IP üzerinden çekiyoruz
                const [resDynamic, resInfo] = await Promise.all([
                    axios.get(DYNAMIC_API, { timeout: 4000 }),
                    axios.get(INFO_API, { timeout: 4000 })
                ]);

                const dynamicData = resDynamic.data;
                const infoData = resInfo.data;

                const clients = dynamicData?.clients ?? 0;
                const sv_maxclients = dynamicData?.sv_maxclients ?? 32;
                const resources = infoData?.resources ?? [];
                const vars = infoData?.vars ?? {};

                const doluOran = Math.min(10, Math.max(0, Math.round((clients / sv_maxclients) * 10)));
                const bar = '█'.repeat(doluOran) + '░'.repeat(10 - doluOran);
                const durum = clients === 0 ? '🔴 Boş' : clients >= sv_maxclients ? '🔴 Dolu' : '🟢 Açık';

                const statusEmbed = new EmbedBuilder()
                    .setColor(COLOR_GREEN)
                    .setAuthor({ name: ' Conways #Kingdom - Sunucu Durumu', iconURL: 'https://cdn.discordapp.com/emojis/1509220458170421399.webp?size=96&animated=false' })
                    .setDescription(`<:well:1509214329524977865>  WELLGUN\n> Anlık sunucu durumu aşağıda listelenmiştir.\n\n────────────────────────────────────`)
                    .addFields(
                        { name: '<:well:1509214329524977865> Sunucu Adı', value: `\`${vars.sv_projectName ?? 'WELLGUN #V8'}\``, inline: false },
                        { name: '<:abcdsa:1509214278542954566> Durum', value: durum, inline: true },
                        { name: '<:member:1509214324940476438> Oyuncu Sayısı', value: `\`${clients} / ${sv_maxclients}\``, inline: true },
                        { name: '<:chest:1509214288659746886> Kaynak Sayısı', value: `\`${resources.length}\``, inline: true },
                        { name: '<a:tatlii:1509214327733747915> Oyun Tipi', value: `\`${vars.gametype ?? 'Bilinmiyor'}\``, inline: true },
                        { name: '<:map:1509214323933708288> Harita', value: `\`${vars.mapname ?? 'Bilinmiyor'}\``, inline: true },
                        { name: '<:leader:1509221925409390792> Yönetim (Leaders)', value: `\`${vars.Leader ?? 'Bilinmiyor'}\``, inline: false },
                        { name: '<:_develop_:1509222033265787083> Geliştiriciler', value: `\`${vars.Developer ?? 'Bilinmiyor'}\``, inline: false },
                        { name: '<:dc:1509222186949283962> Discord', value: `${vars.Discord ?? 'Yok'}`, inline: true },
                        { name: `<:chest:1509214288659746886> Doluluk  [${bar}]`, value: `%${Math.round((clients / sv_maxclients) * 100)} dolu`, inline: false },
                        { name: '📜 Script Örnekleri', value: `\`\`\`${resources.length > 0 ? resources.slice(0, 10).join(', ') : 'Bulunmuyor'}... ve dahası\`\`\``, inline: false },
                        { name: '🕒 Bot Durumu', value: `Son Restart: \`${bootTime.toLocaleString('tr-TR')}\``, inline: false }
                    )
                    .setFooter({ text: 'Conways #Kingdom 𝐈̇𝐃 𝐒𝖝𝐑𝐆𝐔' })
                    .setTimestamp();

                return interaction.editReply({ embeds: [statusEmbed] });
            } catch (e) {
                return interaction.editReply({ embeds: [errorEmbed('Sunucu IP adresine bağlanılamadı. Makine kapalı veya port izinleri kapalı olabilir.')] });
            }
        }

        // 🏆 AKILLI EKİP SIRALAMASI BUTONU
        if (interaction.customId === 'panel_ekip_siralama') {
            await interaction.deferReply(replyOptions);
            try {
                const res = await axios.get(PLAYERS_API, { timeout: 5000 });
                const players = res.data || [];
                const embed = generateFirstWordEkipEmbed(players);
                return interaction.editReply({ embeds: [embed] });
            } catch (e) {
                return interaction.editReply({ embeds: [errorEmbed('Oyuncu listesi (players.json) çekilemedi.')] });
            }
        }
    }

    // --- MODAL SUBMIT (Sorgu İşlemleri) ---
    if (interaction.isModalSubmit()) {
        const isId  = interaction.customId === 'modal_id_sorgu';
        const tip   = isId ? 'id' : 'isim';
        const deger = interaction.fields.getTextInputValue('sorgu_deger').trim();

        await interaction.deferReply(replyOptions);

        let players;
        try {
            const res = await axios.get(PLAYERS_API, { timeout: 5000 });
            players = res.data || [];
        } catch (e) {
            return interaction.editReply({ embeds: [errorEmbed('Sunucu aktif değil veya API portu kapalı.')] });
        }

        const results = players.filter(p =>
            tip === 'id' ? String(p.id) === deger : p.name.toLowerCase().includes(deger.toLowerCase())
        );

        await sendLog(interaction, tip, deger, results.length);

        if (!results.length) return interaction.editReply({ embeds: [errorEmbed(`"${deger}" değerine ait aktif oyuncu bulunamadı.`)] });

        const pingBar = ms => {
            if (ms === '?' || isNaN(ms)) return '⚪';
            if (ms < 60) return '🟢';
            if (ms < 120) return '🟡';
            if (ms < 200) return '🟠';
            return '🔴';
        };

        const lines = results.map((p, i) =>
            `\`${String(i + 1).padStart(2, '0')}\`  **${p.name}**\n      ID: \`${p.id}\`   ${pingBar(p.ping)} Ping: \`${p.ping} ms\``
        ).join('\n\n');

        const tipLabel = tip === 'id' ? `ID: ${deger}` : `İsim: ${deger}`;
        const embed = new EmbedBuilder()
            .setColor(COLOR_GOLD)
            .setAuthor({ name: 'Conways #Kingdom - Sorgu Sonucu' })
            .setTitle(`${SERVER_LABEL}  |  ${tipLabel}`)
            .setDescription(`> **${results.length}** oyuncu bulundu\n\n${'─'.repeat(36)}\n\n${lines}\n\n${'─'.repeat(36)}`)
            .setFooter({ text: 'Conways #Kingdom | İYİ OYUNLAR' })
            .setTimestamp();

        try {
            await interaction.user.send({ embeds: [embed] });
            return interaction.editReply({ embeds: [new EmbedBuilder().setColor(COLOR_GOLD).setDescription('Sorgu sonuçları **DM kutunuza** iletildi.')] });
        } catch {
            return interaction.editReply({ embeds: [embed, new EmbedBuilder().setColor(COLOR_RED).setDescription('DM kutunuz kapalı olduğu için sonuçlar mecburiyetten buraya gönderildi.')] });
        }
    }
});

// ─────────────────────────────────────────
//  YARDIMCI FONKSİYONLAR
// ─────────────────────────────────────────

function generateFirstWordEkipEmbed(players) {
    const tagKutusu = {};

    players.forEach(p => {
        if (!p.name) return;

        const temizIsim = p.name.replace(/[\[\]\(\)\|\-_]/g, ' ').trim();
        const parcalar = temizIsim.split(/\s+/);
        const ilkKelime = parcalar[0]; 

        if (!ilkKelime || ilkKelime.length < 3 || /^\d+$/.test(ilkKelime)) return;

        const kucukHarfTag = ilkKelime.toLowerCase();

        if (!tagKutusu[kucukHarfTag]) {
            tagKutusu[kucukHarfTag] = { orjinalTag: ilkKelime, adet: 0 };
        }
        tagKutusu[kucukHarfTag].get().adet ? tagKutusu[kucukHarfTag].adet++ : tagKutusu[kucukHarfTag].adet = 1;
    });

    const aktifEkipler = Object.values(tagKutusu)
        .filter(ekip => ekip.adet >= 2)
        .sort((a, b) => b.adet - a.adet);

    let descriptionText = `> Oyuncu isimlerinin **sadece ilk kelimesine (tagına)** bakılarak oluşturulan aktif ekip sıralaması.\n\n──────────────────────────────\n`;
    
    if (aktifEkipler.length === 0) {
        descriptionText += `*Şu anda ismi ortak bir tag ile başlayan (en az 2 kişi) bir ekip bulunamadı.*`;
    } else {
        aktifEkipler.slice(0, 15).forEach((ekip, index) => {
            let kupa = '<:sar:1509231609625444604>';
            const duzgunTag = ekip.orjinalTag.charAt(0).toUpperCase() + ekip.orjinalTag.slice(1);
            descriptionText += `${kupa} **${index + 1}.** \`${duzgunTag}\`  ➔  **${ekip.adet}** Aktif Oyuncu\n`;
        });
    }

    descriptionText += `──────────────────────────────\n*Not: Liste %100 Doğruluk Oranı Sağlamamaktadır.*`;

    return new EmbedBuilder()
        .setColor(0x9B59B6)
        .setAuthor({ name: 'Conways #Kingdom - Giriş Tagı Sıralaması', iconURL: 'https://cdn.discordapp.com/emojis/1509220458170421399.webp?size=96' })
        .setDescription(descriptionText)
        .setTimestamp()
        .setFooter({ text: 'Conways #Kingdom | Aktif Ekipler Sıralaması' });
}

function errorEmbed(msg) {
    return new EmbedBuilder().setColor(COLOR_RED).setAuthor({ name: 'S𝖝RGU - Hata' }).setDescription(`Hata: ${msg}`).setTimestamp();
}

async function sendLog(interaction, tip, deger, sonuc) {
    if (!LOG_CHANNEL_ID) return;
    const ch = interaction.guild?.channels.cache.get(LOG_CHANNEL_ID);
    if (!ch) return;
    try {
        await ch.send({
            embeds: [new EmbedBuilder()
                .setColor(COLOR_LOG)
                .setAuthor({ name: 'Conways - Sorgu Log' })
                .addFields(
                    { name: 'Kullanan',  value: `${interaction.user} (${interaction.user.tag})`, inline: false },
                    { name: 'Sunucu',    value: SERVER_LABEL,        inline: true },
                    { name: 'Tip',       value: tip.toUpperCase(),   inline: true },
                    { name: 'Değer',     value: `${deger}`,           inline: true },
                    { name: 'Sonuç',     value: `${sonuc} kayıt`,    inline: true }
                )
                .setTimestamp()]
        });
    } catch (e) { console.error('Log hatası:', e.message); }
}

client.login(process.env.DISCORD_BOT_TOKEN);