const fs = require('fs');
const path = require('path');

const wakingTranslations = {
  ar: {
    "dua_w1_translation": "الحمد لله الذي رد إلينا أرواحنا وأحيانا بعد النوم وإليه البعث والنشور.",
    "dua_w1_benefit": "أول دعاء وأعظم سنّة عند الاستيقاظ — شكر الله على نعمة الحياة واليقظة بعد النوم.",
    "dua_w1_source": "صحيح البخاري ١١/١١٣، صحيح مسلم ٤/٢٠٨٣",

    "dua_w2_translation": "الحمد لله الذي عافاني في بدني، وأعاد إلي روحي، ووفقني وأذن لي بذكره وشكره.",
    "dua_w2_benefit": "اعتراف بثلاث نعم عظيمة عند الاستيقاظ: عافية الجسد، ورد الروح، والتوفيق لذكر الله تعالى.",
    "dua_w2_source": "سنن الترمذي ٣٤٠١",

    "dua_w3_translation": "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، سبحان الله والحمد لله ولا إله إلا الله والله أكبر ولا حول ولا قوة إلا بالله العلي العظيم، رب اغفر لي.",
    "dua_w3_benefit": "دعاء التعارّ من الليل: من قاله عند استيقاظه ليلاً ثم استغفر غُفر له، وإن دعا استُجيب له، فإن صلى قُبلت صلاته.",
    "dua_w3_source": "صحيح البخاري ١١٥٤",

    "dua_w4_translation": "إن في خلق السماوات والأرض واختلاف الليل والنهار لآيات لأولي العقول، الذين يذكرون الله في كل أحوالهم ويتفكرون في عظمة خلقه قائلين: ربنا ما خلقت هذا عبثاً، تنزهت فقنا عذاب النار.",
    "dua_w4_benefit": "سنّة المصطفى ﷺ عند الاستيقاظ لقيام الليل أو الفجر — النظر إلى السماء وتدبر خواتيم سورة آل عمران.",
    "dua_w4_source": "آل عمران ٣: ١٩٠-١٩١، صحيح البخاري ٤٥٦٩",

    "dua_w5_translation": "أصبحنا مستمسكين بدين الإسلام الفطري، وبكلمة التوحيد الخالصة، وبدين نبينا محمد ﷺ، وعلى ملة إبراهيم حنيفاً مسلماً وما كان من المشركين.",
    "dua_w5_benefit": "تجديد التوحيد والإخلاص عند مطلع كل يوم، واستشعار الانتماء لملة الإسلام وهدي الأنبياء.",
    "dua_w5_source": "مسند أحمد ٣/٤٠٦، صحيح الجامع ٤٦٧٤",

    "dua_w6_translation": "اللهم املأ قلبي بالنور، واجعل في بصري وسمعي وحولي في كل جهاتي نوراً، وعظّم لي النور يا رب العالمين.",
    "dua_w6_benefit": "دعاء النور العظيم — طلب الهداية والبصيرة التامة في كل الجوارح والاتجاهات مع إشراقة الصباح.",
    "dua_w6_source": "صحيح البخاري ٦٣١٦، صحيح مسلم ٧٦٣",

    "dua_w7_translation": "اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت. اللهم إني أعوذ بك من الكفر والفقر وعذاب القبر، لا إله إلا أنت.",
    "dua_w7_benefit": "يُقال ثلاث مرات صباحاً لحفظ الجسد والحواس، والاستعاذة من الفقر والكفر وعذاب القبر.",
    "dua_w7_source": "سنن أبي داود ٥٠٩٠، مسند أحمد ٥/٤٢",

    "dua_w8_translation": "اللهم لك الحمد أنت قيوم السماوات والأرض ومن فيهن، ولك الحمد لك ملك السماوات والأرض ومن فيهن، ولك الحمد أنت نور السماوات والأرض ومن فيهن، ولك الحمد أنت الحق ووعدك الحق ولقاؤك حق.",
    "dua_w8_benefit": "دعاء استفتاح قيام الليل العظيم عند الاستيقاظ — تمجيد الله بأجمل صفاته والثناء على ربوبيته وألوهيته.",
    "dua_w8_source": "صحيح البخاري ١١٢٠، صحيح مسلم ٧٦٩",

    "dua_w9_translation": "اللهم إني أسألك خير هذا اليوم: فتحه ونصره ونوره وبركته وهداه، وأعوذ بك من شر ما فيه وشر ما بعده.",
    "dua_w9_benefit": "دعاء الصباح الجامع لطلب التوفيق والبركة والهدى، والاستعاذة من كل شر ومكروه طوال اليوم.",
    "dua_w9_source": "سنن أبي داود ٥٠٨٤",

    "dua_w10_translation": "حسبي الله لا إله إلا هو، عليه توكلت وهو رب العرش العظيم.",
    "dua_w10_benefit": "يُقال 7 مرات صباحاً ومساءً؛ كفاه الله ما أهمه من أمر الدنيا والآخرة.",
    "dua_w10_source": "سنن أبي داود ٥٠٨١"
  },
  en: {
    "dua_w1_translation": "All praise is for Allah Who gave us life after having taken it from us, and unto Him is the resurrection.",
    "dua_w1_benefit": "The essential Sunnah supplication upon waking — praising Allah for the gift of life and consciousness.",
    "dua_w1_source": "Al-Bukhari 11/113, Muslim 4/2083",

    "dua_w2_translation": "All praise is for Allah Who restored health to my body, returned my soul to me, and permitted me to remember Him.",
    "dua_w2_benefit": "Acknowledging three profound daily blessings upon waking: bodily health, restored soul, and divine guidance to remember Allah.",
    "dua_w2_source": "At-Tirmidhi 3401",

    "dua_w3_translation": "None has the right to be worshipped except Allah alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent. Glory be to Allah, all praise is for Allah, there is no deity except Allah, Allah is the Greatest, and there is no power nor might except with Allah, the Most High, the Most Great. My Lord, forgive me.",
    "dua_w3_benefit": "Recited when waking or stirring during the night. The Prophet ﷺ said whoever says this and then asks forgiveness or supplicates, it will be answered; and if they pray, their prayer is accepted.",
    "dua_w3_source": "Al-Bukhari 1154",

    "dua_w4_translation": "Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding. Who remember Allah while standing, sitting, or lying on their sides and contemplate the creation of the heavens and the earth, saying: Our Lord, You did not create this aimlessly; exalted are You; so protect us from the punishment of the Fire.",
    "dua_w4_benefit": "Sunnah of the Prophet ﷺ upon waking for Tahajjud or Fajr — looking at the sky and contemplating the awe-inspiring creation of Allah.",
    "dua_w4_source": "Ali 'Imran 3:190-191, Al-Bukhari 4569",

    "dua_w5_translation": "We have awakened upon the natural disposition of Islam, the word of sincere faith, the religion of our Prophet Muhammad (peace be upon him), and the creed of our father Abraham, who was upright and a Muslim, and not of the polytheists.",
    "dua_w5_benefit": "Morning renewal of pure monotheism, aligning one's soul with the pristine creed of Islam and the prophetic tradition at daybreak.",
    "dua_w5_source": "Ahmad 3/406, Sahih Al-Jami' 4674",

    "dua_w6_translation": "O Allah, place light in my heart, light in my sight, light in my hearing, light on my right, light on my left, light above me, light below me, light before me, light behind me, and magnify my light.",
    "dua_w6_benefit": "Supplication for complete spiritual illumination, insight, and clarity of guidance throughout the day.",
    "dua_w6_source": "Al-Bukhari 6316, Muslim 763",

    "dua_w7_translation": "O Allah, grant well-being to my body. O Allah, grant well-being to my hearing. O Allah, grant well-being to my sight. None has the right to be worshipped except You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. None has the right to be worshipped except You.",
    "dua_w7_benefit": "Recited 3 times each morning for physical health, sensory preservation, and protection against disbelief, poverty, and punishment in the grave.",
    "dua_w7_source": "Abu Dawud 5090, Ahmad 5/42",

    "dua_w8_translation": "O Allah, to You belongs all praise; You are the Sustainer of the heavens and the earth and whoever is in them. To You belongs all praise; to You belongs the kingdom of the heavens and the earth and whoever is in them. To You belongs all praise; You are the Light of the heavens and the earth and whoever is in them. To You belongs all praise; You are the Truth, Your promise is true, and the meeting with You is true.",
    "dua_w8_benefit": "The sublime opening prayer recited by the Prophet ﷺ when waking at night for Tahajjud, exalting Allah's majestic attributes.",
    "dua_w8_source": "Al-Bukhari 1120, Muslim 769",

    "dua_w9_translation": "O Allah, I ask You for the good of this day: its opening, its victory, its light, its blessing, and its guidance; and I seek refuge in You from the evil of what is in it and the evil of what follows it.",
    "dua_w9_benefit": "A comprehensive morning supplication asking for daily success, divine light, blessings, guidance, and protection from all harm.",
    "dua_w9_source": "Abu Dawud 5084",

    "dua_w10_translation": "Allah is sufficient for me. There is no deity except Him. Upon Him I have relied, and He is the Lord of the Great Throne.",
    "dua_w10_benefit": "Recited 7 times morning and evening. The Prophet ﷺ conveyed that Allah will relieve all worldly and spiritual anxieties for whoever recites it.",
    "dua_w10_source": "Abu Dawud 5081"
  },
  de: {
    "dua_w1_translation": "Alles Lob gebührt Allah, Der uns das Leben wiedergab, nachdem Er uns sterben ließ, und zu Ihm ist die Auferstehung.",
    "dua_w1_benefit": "Das grundlegende Sunnah-Bittgebet beim Aufwachen — Dank an Allah für das Geschenk des Lebens und das Erwachen.",
    "dua_w1_source": "Al-Bukhari 11/113, Muslim 4/2083",

    "dua_w2_translation": "Alles Lob gebührt Allah, Der meinem Körper Gesundheit schenkte, mir meine Seele wiedergab und mir erlaubte, Seiner zu gedenken.",
    "dua_w2_benefit": "Anerkennung von drei großen täglichen Segnungen beim Erwachen: Gesundheit, wiedergewonnene Seele und die Erlaubnis zum Gedenken Allahs.",
    "dua_w2_source": "At-Tirmidhi 3401",

    "dua_w3_translation": "Es gibt keinen Gott außer Allah allein, ohne Partner. Sein ist die Herrschaft und Sein das Lob, und Er hat Macht über alle Dinge. Preis sei Allah, und alles Lob gebührt Allah, und es gibt keinen Gott außer Allah, und Allah ist am größten, und es gibt weder Macht noch Kraft außer bei Allah, dem Erhabenen, dem Allgewaltigen. Mein Herr, vergib mir.",
    "dua_w3_benefit": "Bittgebet beim nächtlichen Aufwachen: Wer dies spricht und dann um Vergebung bittet oder ein Bittgebet spricht, wird erhört; und wenn er betet, wird sein Gebet angenommen.",
    "dua_w3_source": "Al-Bukhari 1154",

    "dua_w4_translation": "Gewiss, in der Schöpfung der Himmel und der Erde und dem Wechsel von Nacht und Tag sind Zeichen für die Verständigen. Die Allahs gedenken im Stehen, Sitzen und auf ihren Seiten und über die Schöpfung der Himmel und der Erde nachdenken: Unser Herr, Du hast dies nicht umsonst erschaffen. Preis sei Dir! So bewahre uns vor der Pein des Feuers.",
    "dua_w4_benefit": "Die Sunnah des Propheten ﷺ beim Erwachen für Tahajjud oder Fajr — den Blick zum Himmel wenden und über die Verse der Sure Ali 'Imran nachdenken.",
    "dua_w4_source": "Ali 'Imran 3:190-191, Al-Bukhari 4569",

    "dua_w5_translation": "Wir sind erwacht auf der natürlichen Veranlagung des Islam, auf dem Wort der Aufrichtigkeit, auf der Religion unseres Propheten Muhammad (Friede sei mit ihm) und auf dem Glaubensbekenntnis unseres Vaters Abraham, der aufrecht und ergeben war und nicht zu den Götzendienern gehörte.",
    "dua_w5_benefit": "Morgendliche Erneuerung des reinen Monotheismus und der Treue zur prophetischen Tradition bei Tagesanbruch.",
    "dua_w5_source": "Ahmad 3/406, Sahih Al-Jami' 4674",

    "dua_w6_translation": "O Allah, lege Licht in mein Herz, Licht in mein Sehvermögen, Licht in mein Gehör, Licht zu meiner Rechten, Licht zu meiner Linken, Licht über mich, Licht unter mich, Licht vor mich, Licht hinter mich und vergrößere mein Licht.",
    "dua_w6_benefit": "Bittgebet um vollständige geistige Erleuchtung, Einsicht und Klarheit der Rechtleitung für den Tag.",
    "dua_w6_source": "Al-Bukhari 6316, Muslim 763",

    "dua_w7_translation": "O Allah, schenke meinem Körper Wohlbefinden. O Allah, schenke meinem Gehör Wohlbefinden. O Allah, schenke meinem Sehvermögen Wohlbefinden. Es gibt keinen Gott außer Dir. O Allah, ich nehme Zuflucht bei Dir vor Unglauben und Armut, und ich nehme Zuflucht bei Dir vor der Pein des Grabes. Es gibt keinen Gott außer Dir.",
    "dua_w7_benefit": "Wird dreimal morgens rezitiert zur Bewahrung der körperlichen Gesundheit, der Sinne und zum Schutz vor Armut und Grabespein.",
    "dua_w7_source": "Abu Dawud 5090, Ahmad 5/42",

    "dua_w8_translation": "O Allah, Dir gebührt alles Lob; Du bist der Erhalter der Himmel und der Erde und aller, die darin sind. Dir gebührt alles Lob; Dein ist das Reich der Himmel und der Erde und aller, die darin sind. Dir gebührt alles Lob; Du bist das Licht der Himmel und der Erde und aller, die darin sind. Dir gebührt alles Lob; Du bist die Wahrheit, Dein Versprechen ist wahr und die Begegnung mit Dir ist wahr.",
    "dua_w8_benefit": "Das erhabene Eröffnungsgebet des Propheten ﷺ beim nächtlichen Aufstehen für Tahajjud, das Allahs Majestät preist.",
    "dua_w8_source": "Al-Bukhari 1120, Muslim 769",

    "dua_w9_translation": "O Allah, ich bitte Dich um das Gute dieses Tages: seinen Beginn, seinen Sieg, sein Licht, seinen Segen und seine Rechtleitung; und ich nehme Zuflucht bei Dir vor dem Übel dessen, was in ihm ist, und dem Übel dessen, was danach folgt.",
    "dua_w9_benefit": "Umfassendes morgendliches Bittgebet für Erfolg, göttliches Licht, Segen, Rechtleitung und Schutz vor allem Unheil des Tages.",
    "dua_w9_source": "Abu Dawud 5084",

    "dua_w10_translation": "Allah genügt mir. Es gibt keinen Gott außer Ihm. Auf Ihn vertraue ich, und Er ist der Herr des gewaltigen Thrones.",
    "dua_w10_benefit": "Wird 7 Mal morgens und abends gesprochen; Allah wird demjenigen bei all seinen Sorgen im Diesseits und Jenseits beistehen.",
    "dua_w10_source": "Abu Dawud 5081"
  },
  es: {
    "dua_w1_translation": "Alabado sea Allah, Quien nos devolvió la vida después de habérnosla quitado, y a Él es la resurrección.",
    "dua_w1_benefit": "La súplica fundamental de la Sunnah al despertar: agradecer a Allah por el don de la vida y la conciencia.",
    "dua_w1_source": "Al-Bujari 11/113, Muslim 4/2083",

    "dua_w2_translation": "Alabado sea Allah, Quien restauró la salud a mi cuerpo, me devolvió el alma y me permitió recordarlo.",
    "dua_w2_benefit": "Reconocimiento de tres grandes bendiciones diarias al despertar: la salud corporal, el retorno del alma y el permiso para recordar a Allah.",
    "dua_w2_source": "At-Tirmidhi 3401",

    "dua_w3_translation": "No hay más dios que Allah, Solo, sin asociados. Suyo es el reino y Suya la alabanza, y Él es sobre toda cosa Todopoderoso. Gloria a Allah, alabado sea Allah, no hay más dios que Allah, Allah es el Más Grande, y no hay fuerza ni poder sino en Allah, el Altísimo, el Grandioso. Señor mío, perdóname.",
    "dua_w3_benefit": "Dicho al despertar de noche: quien lo recite y pida perdón o suplique, le será respondido; y si ora, su oración será aceptada.",
    "dua_w3_source": "Al-Bujari 1154",

    "dua_w4_translation": "En la creación de los cielos y de la tierra y en la sucesión de la noche y el día hay signos para los dotados de intelecto. Los que recuerdan a Allah de pie, sentados o recostados, y meditan en la creación de los cielos y de la tierra: ¡Señor nuestro! No creaste esto en vano; ¡gloria a Ti! Presérvanos del castigo del Fuego.",
    "dua_w4_benefit": "Sunnah del Profeta ﷺ al despertar para Tahajjud o Fajr: mirar al cielo y reflexionar sobre las aleyas de Surah Ali 'Imran.",
    "dua_w4_source": "Ali 'Imran 3:190-191, Al-Bujari 4569",

    "dua_w5_translation": "Hemos despertado en la naturaleza pura del Islam, en la palabra de la sincera fe, en la religión de nuestro Profeta Muhammad (la paz sea con él), y en el credo de nuestro padre Abraham, quien fue recto y musulmán, y no de los politeístas.",
    "dua_w5_benefit": "Renovación matutina del monoteísmo puro y de la adhesión a la tradición profética al comenzar el día.",
    "dua_w5_source": "Ahmad 3/406, Sahih Al-Yami' 4674",

    "dua_w6_translation": "¡Oh Allah! Pon luz en mi corazón, luz en mi vista, luz en mi oído, luz a mi derecha, luz a mi izquierda, luz sobre mí, luz debajo de mí, luz delante de mí, luz detrás de mí, y haz inmensa mi luz.",
    "dua_w6_benefit": "Súplica por iluminación espiritual completa, discernimiento y claridad de guía durante todo el día.",
    "dua_w6_source": "Al-Bujari 6316, Muslim 763",

    "dua_w7_translation": "¡Oh Allah! Concede bienestar a mi cuerpo. ¡Oh Allah! Concede bienestar a mi oído. ¡Oh Allah! Concede bienestar a mi vista. No hay más dios que Tú. ¡Oh Allah! Me refugio en Ti de la incredulidad y de la pobreza, y me refugio en Ti del castigo de la tumba. No hay más dios que Tú.",
    "dua_w7_benefit": "Se recita 3 veces cada mañana para preservar la salud corporal, los sentidos y protegerse de la pobreza y el castigo de la tumba.",
    "dua_w7_source": "Abu Dawud 5090, Ahmad 5/42",

    "dua_w8_translation": "¡Oh Allah! Para Ti es toda la alabanza; Tú eres el Sostenedor de los cielos y de la tierra y de quien en ellos habita. Para Ti es toda la alabanza; Tuyo es el reino de los cielos y de la tierra y de quien en ellos habita. Para Ti es toda la alabanza; Tú eres la Luz de los cielos y de la tierra y de quien en ellos habita. Para Ti es toda la alabanza; Tú eres la Verdad, Tu promesa es verdad y el encuentro Contigo es verdad.",
    "dua_w8_benefit": "La sublime súplica de apertura del Profeta ﷺ al despertar por la noche para Tahajjud, exaltando la majestad de Allah.",
    "dua_w8_source": "Al-Bujari 1120, Muslim 769",

    "dua_w9_translation": "¡Oh Allah! Te pido el bien de este día: su apertura, su victoria, su luz, su bendición y su guía; y me refugio en Ti del mal que hay en él y del mal de lo que le sigue.",
    "dua_w9_benefit": "Súplica matutina integral para pedir éxito, luz divina, bendiciones, guía y protección contra todo mal durante el día.",
    "dua_w9_source": "Abu Dawud 5084",

    "dua_w10_translation": "Allah me es suficiente. No hay más dios que Él. En Él he depositado mi confianza, y Él es el Señor del Gran Trono.",
    "dua_w10_benefit": "Se recita 7 veces por la mañana y por la noche; Allah aliviará todas las preocupaciones terrenales y del más allá a quien lo recite.",
    "dua_w10_source": "Abu Dawud 5081"
  },
  fr: {
    "dua_w1_translation": "Louange à Allah Qui nous a rendu la vie après nous avoir fait mourir, et vers Lui est la résurrection.",
    "dua_w1_benefit": "L'invocation essentielle de la Sunnah au réveil — louer Allah pour le don de la vie et de la conscience.",
    "dua_w1_source": "Al-Boukhari 11/113, Mouslim 4/2083",

    "dua_w2_translation": "Louange à Allah Qui a préservé ma santé corporelle, m'a rendu mon âme et m'a permis de L'évoquer.",
    "dua_w2_benefit": "Reconnaissance de trois immenses bienfaits au réveil: la santé du corps, le retour de l'âme et la faveur d'évoquer Allah.",
    "dua_w2_source": "At-Tirmidhi 3401",

    "dua_w3_translation": "Nul n'est digne d'être adoré en dehors d'Allah, Seul sans associé. À Lui la royauté et à Lui la louange, et Il est Omnipotent. Gloire à Allah, louange à Allah, il n'y a de divinité qu'Allah, Allah est le Plus Grand, et il n'y a de force ni de puissance qu'en Allah, le Très-Haut, le Sublime. Seigneur, pardonne-moi.",
    "dua_w3_benefit": "Invoqué lors d'un réveil nocturne. Celui qui le prononce puis demande pardon ou fait des invocations sera exaucé, et s'il prie, sa prière est acceptée.",
    "dua_w3_source": "Al-Boukhari 1154",

    "dua_w4_translation": "En vérité, dans la création des cieux et de la terre, et dans l'alternance de la nuit et du jour, il y a des signes pour les doués d'intelligence. Qui évoquent Allah debout, assis et couchés sur leurs côtés, et méditent sur la création des cieux et de la terre: Notre Seigneur! Tu n'as pas créé cela en vain. Gloire à Toi! Préserve-nous du châtiment du Feu.",
    "dua_w4_benefit": "Sunnah du Prophète ﷺ au réveil pour le Tahajjud ou Fajr — lever les yeux vers le ciel et méditer sur les versets de la sourate Ali 'Imran.",
    "dua_w4_source": "Ali 'Imran 3:190-191, Al-Boukhari 4569",

    "dua_w5_translation": "Nous nous réveillons dans la pure nature de l'Islam, la parole du culte pur, la religion de notre Prophète Muhammad (paix et bénédictions sur lui) et la foi de notre père Abraham, monothéiste et soumis, et point du nombre des associateurs.",
    "dua_w5_benefit": "Renouvellement matinal du monothéisme pur et attachement à la tradition prophétique au lever du jour.",
    "dua_w5_source": "Ahmad 3/406, Sahih Al-Jami' 4674",

    "dua_w6_translation": "Ô Allah! Mets dans mon cœur de la lumière, dans ma vue de la lumière, dans mon ouïe de la lumière, à ma droite de la lumière, à ma gauche de la lumière, au-dessus de moi de la lumière, au-dessous de moi de la lumière, devant moi de la lumière, derrière moi de la lumière, et amplifie ma lumière.",
    "dua_w6_benefit": "Invocation pour une illumination spirituelle totale, une clairvoyance et une guidée lumineuse tout au long de la journée.",
    "dua_w6_source": "Al-Boukhari 6316, Mouslim 763",

    "dua_w7_translation": "Ô Allah! Préserve mon corps. Ô Allah! Préserve mon ouïe. Ô Allah! Préserve ma vue. Nul n'est digne d'être adoré en dehors de Toi. Ô Allah! Je cherche refuge auprès de Toi contre l'incroyance et la pauvreté, et je cherche refuge auprès de Toi contre le supplice de la tombe. Nul n'est digne d'être adoré en dehors de Toi.",
    "dua_w7_benefit": "Récitée 3 fois le matin pour préserver la santé physique, les sens et se protéger de la pauvreté et du supplice de la tombe.",
    "dua_w7_source": "Abou Dawoud 5090, Ahmad 5/42",

    "dua_w8_translation": "Ô Allah! À Toi appartient la louange; Tu es le Soutien des cieux et de la terre et de ceux qui s'y trouvent. À Toi appartient la louange; à Toi appartient le royaume des cieux et de la terre et de ceux qui s'y trouvent. À Toi appartient la louange; Tu es la Lumière des cieux et de la terre et de ceux qui s'y trouvent. À Toi appartient la louange; Tu es la Vérité, Ta promesse est vraie et la rencontre avec Toi est vraie.",
    "dua_w8_benefit": "La sublime invocation d'ouverture du Prophète ﷺ lors du réveil nocturne pour le Tahajjud, exaltant la majesté d'Allah.",
    "dua_w8_source": "Al-Boukhari 1120, Mouslim 769",

    "dua_w9_translation": "Ô Allah! Je Te demande le bien de ce jour: son ouverture, sa victoire, sa lumière, sa bénédiction et sa guidée; et je cherche refuge auprès de Toi contre le mal qu'il renferme et le mal qui le suit.",
    "dua_w9_benefit": "Invocation matinale complète demandant le succès, la lumière divine, la bénédiction, la guidée et la protection contre tout mal.",
    "dua_w9_source": "Abou Dawoud 5084",

    "dua_w10_translation": "Allah me suffit. Il n'y a de divinité que Lui. En Lui je place ma confiance, et Il est le Seigneur du Trône Sublime.",
    "dua_w10_benefit": "Récité 7 fois le matin et le soir; Allah suffira à celui qui le récite pour tous ses soucis d'ici-bas et de l'au-delà.",
    "dua_w10_source": "Abou Dawoud 5081"
  },
  ur: {
    "dua_w1_translation": "تمام تعریفیں اللہ کے لیے ہیں جس نے ہمیں مارنے کے بعد زندہ کیا اور اسی کی طرف اٹھ کر جانا ہے۔",
    "dua_w1_benefit": "بیدار ہوتے ہی پہلی اور سب سے افضل مسنون دعا — زندگی اور ہوش کی نعمت پر اللہ کا شکر ادا کرنا۔",
    "dua_w1_source": "صحیح بخاری 11/113، صحیح مسلم 4/2083",

    "dua_w2_translation": "تمام تعریفیں اللہ کے لیے ہیں جس نے میرے جسم کو عافیت بخشی، میری روح مجھے لوٹائی اور مجھے اپنے ذکر کی اجازت و توفیق بخشی۔",
    "dua_w2_benefit": "صبح بیداری پر تین عظیم نعمتوں کا اعتراف: جسمانی صحت، روح کی بحالی اور ذکرِ الٰہی کی توفیق۔",
    "dua_w2_source": "سنن ترمذی 3401",

    "dua_w3_translation": "اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں، اسی کی بادشاہی ہے اور اسی کی حمد، اور وہ ہر چیز پر قادر ہے۔ پاک ہے اللہ، تمام تعریفیں اللہ کے لیے ہیں، اللہ کے سوا کوئی معبود نہیں، اور اللہ سب سے بڑا ہے، اور گناہوں سے بچنے کی طاقت اور نیکی کرنے کی قوت اللہ ہی کی طرف سے ہے۔ اے میرے رب، مجھے بخش دے۔",
    "dua_w3_benefit": "رات کو آنکھ کھلنے پر مسنون دعا: جو شخص اسے پڑھ کر مغفرت مانگے یا دعا کرے وہ قبول ہوتی ہے، اور نماز پڑھے تو نماز قبول ہوتی ہے۔",
    "dua_w3_source": "صحیح بخاری 1154",

    "dua_w4_translation": "بے شک آسمانوں اور زمین کی پیدائش میں اور رات اور دن کے باری باری آنے میں عقل والوں کے لیے نشانیاں ہیں۔ جو کھڑے، بیٹھے اور اپنے پہلوؤں پر لیٹے اللہ کو یاد کرتے ہیں اور آسمانوں اور زمین کی پیدائش میں غور و فکر کرتے ہیں: اے ہمارے رب! تو نے یہ سب بے مقصد نہیں بنایا، تو پاک ہے، پس ہمیں آگ کے عذاب سے بچا۔",
    "dua_w4_benefit": "تہجد یا فجر کے لیے بیدار ہونے پر نبی کریم ﷺ کی سنت مبارکہ — آسمان کی طرف دیکھنا اور سورہ آل عمران کی آیات میں غور و فکر کرنا۔",
    "dua_w4_source": "آل عمران 3: 190-191، صحیح بخاری 4569",

    "dua_w5_translation": "ہم نے اسلام کی فطرت، اخلاص کے کلمے، اپنے نبی محمد ﷺ کے دین اور اپنے والد ابراہیم (علیہ السلام) کے طریقے پر صبح کی، جو یکسو مسلمان تھے اور مشرکوں میں سے نہ تھے۔",
    "dua_w5_benefit": "صبح کے وقت خالص توحید، دینِ اسلام اور سنتِ نبوی پر استقامت و ثابت قدمی کی تجدید۔",
    "dua_w5_source": "مسند احمد 3/406، صحیح الجامع 4674",

    "dua_w6_translation": "اے اللہ! میرے دل میں نور ڈال دے، میری آنکھوں میں نور، میرے کانوں میں نور، میرے دائیں نور، میرے بائیں نور، میرے اوپر نور، میرے نیچے نور، میرے آگے نور، میرے پیچھے نور، اور میرے لیے نور کو عظیم فرما۔",
    "dua_w6_benefit": "روحانی روشنی، بصیرت اور دن بھر کے لیے تمام اعضاء و جہات میں کامل نور و ہدایت کی جامع دعا۔",
    "dua_w6_source": "صحیح بخاری 6316، صحیح مسلم 763",

    "dua_w7_translation": "اے اللہ! میرے بدن کو عافیت دے، اے اللہ! میرے کانوں کو عافیت دے، اے اللہ! میری آنکھوں کو عافیت دے، تیرے سوا کوئی معبود نہیں۔ اے اللہ! میں کفر اور محتاجی سے تیری پناہ مانگتا ہوں، اور قبر کے عذاب سے تیری پناہ مانگتا ہوں، تیرے سوا کوئی معبود نہیں۔",
    "dua_w7_benefit": "صبح کے وقت 3 مرتبہ پڑھنا مسنون ہے؛ جسم اور حواس کی تندرستی، اور کفر، فقر و عذابِ قبر سے حفاظت کے لیے۔",
    "dua_w7_source": "سنن ابی داؤد 5090، مسند احمد 5/42",

    "dua_w8_translation": "اے اللہ! تیرے ہی لیے تمام تعریفیں ہیں، تو آسمانوں اور زمین اور ان میں موجود تمام مخلوقات کا تھامنے والا ہے۔ تیرے ہی لیے تمام تعریفیں ہیں، تیرے ہی لیے آسمانوں اور زمین اور ان کی تمام مخلوق کی بادشاہی ہے۔ تیرے ہی لیے تمام تعریفیں ہیں، تو آسمانوں اور زمین اور جو کچھ ان میں ہے ان کا نور ہے۔ تیرے ہی لیے تمام تعریفیں ہیں، تو حق ہے، تیرا وعدہ سچ ہے، اور تیری ملاقات برحق ہے۔",
    "dua_w8_benefit": "رات کو تہجد کے لیے بیداری پر نبی کریم ﷺ کی انتہائی بابرکت اور جلیل القدر دعائے استفتاح، جس میں اللہ کی عظمت کا بیان ہے۔",
    "dua_w8_source": "صحیح بخاری 1120، صحیح مسلم 769",

    "dua_w9_translation": "اے اللہ! میں تجھ سے اس دن کی بھلائی مانگتا ہوں: اس کی فتح، اس کی نصرت، اس کا نور، اس کی برکت اور اس کی ہدایت؛ اور میں اس دن کے شر سے اور اس کے بعد کے شر سے تیری پناہ مانگتا ہوں۔",
    "dua_w9_benefit": "دن کی ابتدا میں فتح، نصرت، نور، برکت اور ہدایت حاصل کرنے اور تمام برائیوں سے پناہ مانگنے کی جامع مسنون دعا۔",
    "dua_w9_source": "سنن ابی داؤد 5084",

    "dua_w10_translation": "مجھے اللہ ہی کافی ہے، اس کے سوا کوئی معبود نہیں، اسی پر میں نے بھروسہ کیا، اور وہ عرشِ عظیم کا رب ہے۔",
    "dua_w10_benefit": "صبح اور شام 7 مرتبہ پڑھنا مسنون ہے؛ اللہ تعالیٰ پڑھنے والے کے دنیا اور آخرت کے تمام غموں اور پریشانیوں کے لیے کافی ہو جاتا ہے۔",
    "dua_w10_source": "سنن ابی داؤد 5081"
  }
};

const i18nDir = path.join(__dirname, 'src', 'i18n');

for (const [lang, translations] of Object.entries(wakingTranslations)) {
  const filePath = path.join(i18nDir, `${lang}.json`);
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    continue;
  }
  const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  Object.assign(content, translations);
  fs.writeFileSync(filePath, JSON.stringify(content, null, 2), 'utf8');
  console.log(`Updated ${lang}.json successfully with ${Object.keys(translations).length} keys.`);
}
