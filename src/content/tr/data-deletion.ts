import type { TextPageCopy } from "../types.ts";
import { contact } from "./contact.ts";

const title = "Bilgilerinizin silinmesini isteyin";

/** How a patient asks for the deletion of what the application keeps. A word joiner keeps "e-posta" on one line. */
export const dataDeletion: TextPageCopy = {
  meta: {
    title: `${title} | Hospiva`,
    description: `${title}. ${contact.email} adresine yazın. Talebinizi klinikle birlikte ele alırız ve sonucu size yazarız.`,
  },
  turkish: {
    title,
    intro:
      "Bir kliniğe WhatsApp, Messenger ya da Instagram’dan yazdıysanız ya da reklam formunu doldurduysanız ve klinik Hospiva kullanıyorsa, saklanan bilgilerinizin silinmesini isteyebilirsiniz.",
    sections: [
      {
        blocks: [
          {
            steps: [
              "{email} adresine yazın. İsterseniz doğrudan kliniğe de yazabilirsiniz.",
              "Hangi kliniğe, hangi kanaldan ve hangi telefon numarası, e-\u2060posta ya da kullanıcı adıyla yazdığınızı belirtin. Sağlık bilgisi ya da belge göndermeyin.",
              "Hesabın size ait olduğunu doğrulamak için o kanaldan bir mesaj göndermenizi isteyebiliriz.",
              "Talebinizi klinikle birlikte ele alırız ve sonucu size yazarız.",
            ],
          },
          "Bilgilerinizi görmek ya da düzeltmek için de aynı adrese yazabilirsiniz.",
        ],
      },
      {
        title: "Ne silinir?",
        blocks: [
          "Adınız, kullanıcı adınız, telefon numaranız, yazışmalarınız, yorumlarınız, form cevaplarınız ve gönderdiğiniz dosyalar.",
        ],
      },
      {
        title: "Ne kalabilir?",
        blocks: [
          "Silinemeyen bir kayıt varsa hangisi olduğunu ve nedenini cevapta yazarız. Daha önce alınmış yedeklerdeki kopyalar, o yedekler silinene kadar durur.",
          "Mesajlarınızın Meta’daki ve kliniğin telefonundaki kopyaları bu taleple silinmez, onlar için WhatsApp, Messenger ya da Instagram’ın kendi ayarlarını kullanın ya da kliniğe yazın.",
        ],
      },
    ],
  },
  english: {
    title: "Request deletion of your information",
    intro:
      "If you wrote to a clinic on WhatsApp, Messenger or Instagram, or filled in its lead ad form, and the clinic uses Hospiva, you can request the deletion of the information kept about you.",
    sections: [
      {
        blocks: [
          {
            steps: [
              "Write to {email}. You can also write directly to the clinic.",
              "Tell us which clinic you wrote to, on which channel, and with which phone number, email address or username. Do not send health information or documents.",
              "We may ask you to send a message from that channel to confirm that the account is yours.",
              "We handle your request together with the clinic and write to you with the result.",
            ],
          },
          "You can write to the same address to see or correct your information.",
        ],
      },
      {
        title: "What is deleted?",
        blocks: ["Your name, username, phone number, conversations, comments, form answers and the files you sent."],
      },
      {
        title: "What may remain?",
        blocks: [
          "If a record cannot be deleted, our answer says which one and why. Copies in backups taken earlier remain until those backups are deleted.",
          "Copies of your messages at Meta and on the clinic’s phone are not deleted by this request. For those, use the settings of WhatsApp, Messenger or Instagram, or write to the clinic.",
        ],
      },
    ],
  },
};
