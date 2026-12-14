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
    desarrollo: "/desarrollo/",
    cloud: "/cloud/",
  };
  const whatsappMessages = {
    siniestros: "Hola, Pragma. Nos interesa ver la demo para liquidadores de siniestros.",
    obras: "Hola, Pragma. Queremos conversar sobre el seguimiento de nuestras obras.",
    facturas: "Hola, Pragma. Queremos conversar sobre el ingreso de facturas de proveedores.",
    crm: "Hola, Pragma. Queremos conversar sobre nuestro CRM.",
    alianzas: "Hola, Pragma. Queremos conversar sobre una colaboración en un proyecto de desarrollo.",
    "cloud-autoservicio": "Hola, Pragma. Me interesa la lista de espera de Pragma Cloud Autoservicio.",
    "cloud-administrado": "Hola, Pragma. Quiero consultar por el alojamiento administrado de Pragma Cloud.",
  };
  const interest = currentUrl.searchParams.get("interes");
  const planNames = { vps: "VPS Administrado", plus: "VPS Administrado Plus" };
  const planKey = currentUrl.searchParams.get("plan");
  const planField = contactForm.elements.namedItem("plan");
  if (Object.hasOwn(planNames, planKey)) planField.value = planKey;
  const origin = currentUrl.searchParams.get("origen");
  const interestField = contactForm.elements.namedItem("interest");
  const contactIntro = document.getElementById("contact-intro");
  const messageLabel = document.getElementById("message-label");
  const contactTitle = document.getElementById("contact-title");
  const defaultTitle = contactTitle.innerHTML;
  const defaultIntro = contactIntro.textContent;
  const defaultMessageLabel = messageLabel.textContent;
  const whatsapp = document.getElementById("whatsapp");
  const defaultWhatsappUrl = whatsapp.href;
  if (Array.from(interestField.options).some((option) => option.value === interest)) {
    interestField.value = interest;
  }
  contactForm.elements.namedItem("page_path").value = Object.hasOwn(originPaths, origin) ? originPaths[origin] : "/";
  for (const [key, value] of campaign) contactForm.elements.namedItem(key).value = value;

  const updateContact = () => {
    const selectedInterest = interestField.value;
    const isWaitlist = selectedInterest === "cloud-autoservicio";
    const isCloud = isWaitlist || selectedInterest === "cloud-administrado";
    const isDevelopment = selectedInterest && !isCloud;
    document.getElementById("interest-wrap").hidden = !isDevelopment && !isWaitlist;
    document.getElementById("plan-wrap").hidden = selectedInterest !== "cloud-administrado";
    planField.disabled = selectedInterest !== "cloud-administrado";
    contactForm.querySelector('button[type="submit"]').firstChild.textContent = isDevelopment || isWaitlist ? "Enviar consulta " : "Solicitar cotización ";
    const plan = planNames[planField.value];
    contactForm.elements.namedItem("company").required = !isCloud;
    document.getElementById("company-label").textContent = isCloud ? "Empresa (opcional)" : "Empresa";
    contactIntro.textContent = isWaitlist
      ? "Anotá tu aplicación para la futura beta de Pragma Cloud. Te vamos a contactar por este correo si tu app encaja con la etapa de prueba."
      : isCloud
        ? defaultIntro
        : isDevelopment
          ? "Contanos qué proceso necesitan ordenar y qué herramientas usan hoy."
          : defaultIntro;
    contactTitle.innerHTML = isDevelopment ? "Hablemos de<br>tu proyecto." : defaultTitle;
    messageLabel.textContent = isDevelopment ? "¿Qué necesitan resolver?" : defaultMessageLabel;

    const destination = new URL(defaultWhatsappUrl);
    if (Object.hasOwn(whatsappMessages, selectedInterest)) {
      destination.searchParams.set("text", whatsappMessages[selectedInterest]);
    }
    if (plan && selectedInterest === "cloud-administrado") {
      destination.searchParams.set("text", `Hola, Pragma. Quiero cotizar ${plan} para mi aplicación.`);
    }
    whatsapp.href = destination.href;
  };
  interestField.addEventListener("change", updateContact);
  planField.addEventListener("change", updateContact);
  for (const link of document.querySelectorAll("[data-select-plan]")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      interestField.value = "cloud-administrado";
      planField.value = link.dataset.selectPlan;
      contactForm.elements.namedItem("page_path").value = originPaths.cloud;
      updateContact();
      history.replaceState(null, "", link.href);
      document.getElementById("consulta").scrollIntoView();
      contactForm.elements.namedItem("name").focus({ preventScroll: true });
    });
  }
  updateContact();
}
