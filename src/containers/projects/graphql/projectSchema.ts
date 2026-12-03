import { translate as t } from "@/i18n";
import * as Yup from "yup";


export const projectSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required(t("projectNameIsRequired")),

  description: Yup.string()
    .trim()
    .required(t("projectDescriptionIsRequired")),

  color: Yup.string().required(t("chooseAProjectColor")),

  tecknologies: Yup.array()
    .of(Yup.string().trim().min(1))
    .min(1, t("enterAtLeastOneTechnology"))
    .required(t("enterAtLeastOneTechnology")),

  progress: Yup.number()
    .transform((value, originalValue) =>
      originalValue === "" || originalValue === null
        ? undefined
        : Number(originalValue),
    )
    .min(0, t("progressMustBeAtLeast0"))
    .max(100, t("progressMustBeAtMost100"))
    .required(t("progressIsRequired")),

  progressMode: Yup.string()
    .oneOf(["AUTOMATIC", "MANUAL"])
    .required(),

  projectStatus: Yup.string()
    .oneOf(["ACTIVE", "ARCHIVED", "DONE", "PAUSED", "PLANNING"])
    .required(),

  isPinned: Yup.boolean().required(),
});

