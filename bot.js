const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

// ===== CONFIG =====
const TOKEN = "MTUwMDU3ODYzNDYyNzQyMDMwMQ.Gd28FI.3Y4GYDEiiXvbNob6z_-RX6Vw-49ve61XbuqaxM";
const CLIENT_ID = "1500578634627420301";
// ===================

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ===== SISTEMA =====
let sistemaAtivo = true;
const tickets = new Map();

// ===== CONFIG VISUAL =====
let config = {
  titulo: "🎫 Central de Suporte",
  descricao: `➡️ Precisa de ajuda? Selecione a categoria abaixo para abrir um ticket.

🔎 Suporte — Dúvidas sobre scripts e funcionalidades  
❌ Denúncia — Reportar um membro por quebra de regras  
✏️ Content Creator — Parceria ou tag de criador  
⚙️ Outros — Assuntos gerais`,
  cor: "#5865F2",
  imagem: "https://raw.githubusercontent.com/cynuxsecurity/CynuxSecurity/main/usr/share/backgrounds/cynuxsecwap_4.png",
  rodape: "feito pela equipe nami script"
};

// ===== COMANDOS =====
const commands = [
  new SlashCommandBuilder().setName("ticket").setDescription("Abrir painel"),
  new SlashCommandBuilder().setName("adm").setDescription("Painel admin")
];

const rest = new REST({ version: "10" }).setToken(TOKEN);
(async () => {
  try {
    await rest.put(Routes.applicationCommands(CLIENT_ID), {
      body: commands.map(c => c.toJSON())
    });
    console.log("✅ Comandos registrados globalmente");
  } catch (err) {
    console.error("Erro ao registrar comandos:", err);
  }
})();

client.once("ready", () => {
  console.log(`🔥 ${client.user.tag} ONLINE`);
});

// ===== PAINEL =====
function painel() {
  const embed = new EmbedBuilder()
    .setColor(config.cor)
    .setTitle(config.titulo)
    .setDescription(config.descricao)
    .setImage(config.imagem)
    .setFooter({ text: config.rodape });

  const menu = new StringSelectMenuBuilder()
    .setCustomId("menu_ticket")
    .setPlaceholder("Selecionar categoria")
    .addOptions([
      { label: "Suporte", value: "suporte", emoji: "🔎" },
      { label: "Denúncia", value: "denuncia", emoji: "❌" },
      { label: "Content Creator", value: "creator", emoji: "✏️" },
      { label: "Outros", value: "outros", emoji: "⚙️" }
    ]);

  return {
    embeds: [embed],
    components: [new ActionRowBuilder().addComponents(menu)]
  };
}

// ===== BOTÕES =====
function botoes() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("assumir").setLabel("Assumir").setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId("fechar").setLabel("Fechar").setStyle(ButtonStyle.Danger)
  );
}

// ===== INTERAÇÃO =====
client.on("interactionCreate", async (i) => {

  // /ticket e /adm
  if (i.isChatInputCommand()) {
    if (i.commandName === "ticket") {
      if (!sistemaAtivo) {
        return i.reply({ content: "❌ Sistema desativado", ephemeral: true });
      }
      return i.reply(painel());
    }

    if (i.commandName === "adm") {
      if (!i.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return i.reply({ content: "❌ Sem permissão", ephemeral: true });
      }

      return i.reply({
        content: "⚙️ **Painel Admin**\nControle o sistema abaixo:",
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId("toggle").setLabel("ON/OFF").setStyle(ButtonStyle.Danger),
            new ButtonBuilder().setCustomId("editar").setLabel("Editar Tema").setStyle(ButtonStyle.Primary)
          )
        ],
        ephemeral: true
      });
    }
  }

  // MENU DE CATEGORIAS
  if (i.isStringSelectMenu()) {

    if (!sistemaAtivo) {
      return i.reply({ content: "❌ Tickets desativados temporariamente.", ephemeral: true });
    }

    // ANTI MULTI-TICKET
    if (tickets.has(i.user.id)) {
      const canalID = tickets.get(i.user.id);
      const canal = i.guild.channels.cache.get(canalID);

      if (canal) {
        return i.reply({
          content: `⚠️ Você já possui um ticket aberto: ${canal}`,
          ephemeral: true
        });
      } else {
        tickets.delete(i.user.id);
      }
    }

    const tipo = i.values[0];

    const canal = await i.guild.channels.create({
      name: `ticket-${i.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: i.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
        {
          id: i.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory
          ]
        }
      ]
    });

    tickets.set(i.user.id, canal.id);

    await canal.send({
      content: `<@${i.user.id}>`,
      embeds: [
        new EmbedBuilder()
          .setColor(config.cor)
          .setTitle("🎫 Ticket Aberto")
          .setDescription(`**Categoria:** ${tipo}\n\nOlá ${i.user}! Descreva sua situação com detalhes e nossa equipe irá te atender em breve.`)
          .setThumbnail(i.user.displayAvatarURL())
          .setFooter({ text: config.rodape })
          .setTimestamp()
      ],
      components: [botoes()]
    });

    await i.reply({ content: `✅ Ticket criado com sucesso: ${canal}`, ephemeral: true });
  }

  // BOTÕES
  if (i.isButton()) {

    if (i.customId === "assumir") {
      return i.reply({ content: `👤 ${i.user} assumiu este ticket.` });
    }

    if (i.customId === "toggle") {
      sistemaAtivo = !sistemaAtivo;
      return i.reply({
        content: `🔧 Sistema de tickets agora está: **${sistemaAtivo ? "✅ ATIVADO" : "❌ DESATIVADO"}**`,
        ephemeral: true
      });
    }

    if (i.customId === "editar") {
      const modal = new ModalBuilder()
        .setCustomId("editar_modal")
        .setTitle("Editar Tema do Painel");

      const titulo = new TextInputBuilder()
        .setCustomId("titulo")
        .setLabel("Título do Painel")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      const desc = new TextInputBuilder()
        .setCustomId("desc")
        .setLabel("Descrição")
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(false);

      const cor = new TextInputBuilder()
        .setCustomId("cor")
        .setLabel("Cor HEX (ex: #5865F2)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      const rodape = new TextInputBuilder()
        .setCustomId("rodape")
        .setLabel("Texto do Rodapé")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder().addComponents(titulo),
        new ActionRowBuilder().addComponents(desc),
        new ActionRowBuilder().addComponents(cor),
        new ActionRowBuilder().addComponents(rodape)
      );

      return i.showModal(modal);
    }

    if (i.customId === "fechar") {
      const modal = new ModalBuilder()
        .setCustomId("fechar_modal")
        .setTitle("Fechar Ticket");

      const motivo = new TextInputBuilder()
        .setCustomId("motivo")
        .setLabel("Motivo do encerramento")
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true);

      modal.addComponents(new ActionRowBuilder().addComponents(motivo));

      return i.showModal(modal);
    }

    // AVALIAÇÃO POR ESTRELAS
    if (["1", "2", "3", "4", "5"].includes(i.customId)) {
      const nota = i.customId;
      const estrelaMap = { "1": "⭐", "2": "⭐⭐", "3": "⭐⭐⭐", "4": "⭐⭐⭐⭐", "5": "⭐⭐⭐⭐⭐" };

      for (const [uid, cid] of tickets.entries()) {
        if (cid === i.channel.id) {
          tickets.delete(uid);
          break;
        }
      }

      await i.reply({
        content: `${estrelaMap[nota]} Obrigado pela avaliação **${nota}/5**! O ticket será encerrado.`,
        ephemeral: true
      });

      setTimeout(() => i.channel.delete().catch(() => {}), 3000);
    }
  }

  // MODAIS
  if (i.isModalSubmit()) {

    if (i.customId === "editar_modal") {
      const novoTitulo = i.fields.getTextInputValue("titulo");
      const novaDesc = i.fields.getTextInputValue("desc");
      const novaCor = i.fields.getTextInputValue("cor");
      const novoRodape = i.fields.getTextInputValue("rodape");

      if (novoTitulo) config.titulo = novoTitulo;
      if (novaDesc) config.descricao = novaDesc;
      if (novaCor) config.cor = novaCor;
      if (novoRodape) config.rodape = novoRodape;

      return i.reply({ content: "✅ Tema atualizado com sucesso!", ephemeral: true });
    }

    if (i.customId === "fechar_modal") {
      const motivo = i.fields.getTextInputValue("motivo");

      const estrelas = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("1").setLabel("⭐").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("2").setLabel("⭐⭐").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("3").setLabel("⭐⭐⭐").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("4").setLabel("⭐⭐⭐⭐").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("5").setLabel("⭐⭐⭐⭐⭐").setStyle(ButtonStyle.Success)
      );

      await i.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF0000")
            .setTitle("🔒 Ticket Sendo Encerrado")
            .setDescription(`**Motivo:** ${motivo}\n\nAvalie o atendimento recebido:`)
            .setFooter({ text: config.rodape })
            .setTimestamp()
        ],
        components: [estrelas]
      });

      await i.reply({ content: "🔒 Aguardando avaliação para fechar o ticket...", ephemeral: true });
    }
  }

});

client.login(TOKEN);
