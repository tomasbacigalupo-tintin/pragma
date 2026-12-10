const campaignFields = ["utm_source", "utm_medium", "utm_campaign"];
const currentUrl = new URL(window.location.href);
const campaign = new URLSearchParams();
for (const field of campaignFields) {
  const value = currentUrl.searchParams.get(field)?.slice(0, 100);
  if (value) campaign.set(field, value);
}

if (campaign.size) {
  for (const link of document.querySelectorAll('a[data-preserve-campaign], a[href^="/?"][href$="#consulta"]')) {
    const destination = new URL(link.href, currentUrl);
    if (destination.origin !== currentUrl.origin) continue;
    for (const [key, value] of campaign) destination.searchParams.set(key, value);
    link.href = destination.href;
  }
}

const contactForm = document.forms.namedItem("pragma-contact");
if (contactForm) {
  const originPaths = {
    siniestros: "/siniestros/",
    obras: "/obras/",
    facturas: "/facturas/",
    alianzas: "/alianzas/",
  };
  const whatsappMessages = {
    siniestros: "Hola, Pragma. Nos interesa ver la demo para liquidadores de siniestros.",
    obras: "Hola, Pragma. Queremos conversar sobre el seguimiento de nuestras obras.",
    facturas: "Hola, Pragma. Queremos conversar sobre el ingreso de facturas de proveedores.",
    crm: "Hola, Pragma. Queremos conversar sobre nuestro CRM.",
    alianzas: "Hola, Pragma. Queremos conversar sobre una colaboración en un proyecto de desarrollo.",
  };
  const interest = currentUrl.searchParams.get("interes");
  const origin = currentUrl.searchParams.get("origen");
  const interestField = contactForm.elements.namedItem("interest");
  if (Array.from(interestField.options).some((option) => option.value === interest)) {
    interestField.value = interest;
  }
  contactForm.elements.namedItem("page_path").value = Object.hasOwn(originPaths, origin) ? originPaths[origin] : "/";
  for (const [key, value] of campaign) contactForm.elements.namedItem(key).value = value;

  if (Object.hasOwn(whatsappMessages, interest)) {
    const whatsapp = document.getElementById("whatsapp");
    const destination = new URL(whatsapp.href);
    destination.searchParams.set("text", whatsappMessages[interest]);
    whatsapp.href = destination.href;
  }
}
