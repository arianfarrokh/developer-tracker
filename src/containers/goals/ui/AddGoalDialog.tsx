"use client";

import { LoadingAnimation } from "@/components/shared/main-loading";
import { translate as t } from "@/i18n";
import { CustomInputWithLabel } from "@/components/input/CustomInputWithLable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAlert } from "@/providers/alert-provider";
import { useMutation } from "@apollo/client/react";
import { useFormik } from "formik";
import { Plus } from "lucide-react";
import * as Yup from "yup";
import { createGoalMutation } from "../graphql/mutation";

type AddGoalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => Promise<unknown>;
};

const initialValues: CreateGoalInput = {
  title: "",
  description: "",
  priority: 5,
};

const createGoalSchema = Yup.object({
  title: Yup.string().trim().required(t("goalTitleIsRequired")),
  description: Yup.string().trim().required(t("goalDescriptionIsRequired")),
  priority: Yup.number()
    .min(1, t("priorityMustBeAtLeast1"))
    .max(10, t("priorityMustBeAtMost10"))
    .required(t("priorityIsRequired")),
});

export function AddGoalDialog({
  open,
  onOpenChange,
  onCreated,
}: AddGoalDialogProps) {
  const { success, error: showError } = useAlert();
  const [createGoal, { loading }] = useMutation(createGoalMutation);

  const formik = useFormik<CreateGoalInput>({
    initialValues,
    validationSchema: createGoalSchema,
    onSubmit: async (values, helpers) => {
      try {
        const { data } = await createGoal({
          variables: {
            input: {
              title: values.title.trim(),
              description: values.description.trim(),
              priority: Number(values.priority),
            },
          },
        });

        if (!data?.createGoal?.result?.id) {
          throw new Error("Create goal returned no result");
        }

        await onCreated();
        helpers.resetForm();
        onOpenChange(false);
        success(t("success"), [t("goalCreatedSuccessfully")]);
      } catch {
        showError(t("error"), [t("couldNotCreateTheGoalTryAgain")]);
      } finally {
        helpers.setSubmitting(false);
      }
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !formik.isSubmitting) {
      formik.resetForm();
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[min(90vh,620px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="space-y-2 border-b border-border/60 bg-muted/20 px-5 py-5 text-start sm:px-6">
          <DialogTitle className="text-xl font-semibold tracking-tight">{t("addANewGoal")}</DialogTitle>
          <DialogDescription className="leading-relaxed">{t("enterTheGoalTitleDescriptionAndPriority")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={formik.handleSubmit} noValidate>
          <div className="space-y-3 px-5 py-4 sm:px-6">
            <CustomInputWithLabel
              id="goal-title"
              name="title"
              label={t("goalTitle")}
              value={formik.values.title}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder={t("forExampleLearnNet")}
              error={formik.touched.title ? formik.errors.title : undefined}
            />

            <CustomInputWithLabel
              id="goal-description"
              name="description"
              label={t("description")}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder={t("aBriefDescriptionOfTheGoal")}
              multiline
              rows={2}
              error={
                formik.touched.description
                  ? formik.errors.description
                  : undefined
              }
            />

            <div className="space-y-1">
              <Label htmlFor="goal-priority">{t("priority")}</Label>
              <Input
                id="goal-priority"
                name="priority"
                type="number"
                min={1}
                max={10}
                value={formik.values.priority}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                aria-invalid={Boolean(
                  formik.touched.priority && formik.errors.priority,
                )}
              />
              {formik.touched.priority && formik.errors.priority ? (
                <p className="text-sm text-destructive">
                  {formik.errors.priority}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">{t("aNumberFrom1To10")}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border/60 bg-muted/20 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
              className="sm:min-w-24"
            >{t("cancel2")}</Button>
            <Button
              type="submit"
              disabled={loading || formik.isSubmitting}
              className="gap-2 sm:min-w-36"
            >
              <Plus className="size-4" />
              {formik.isSubmitting && <LoadingAnimation />}
              {formik.isSubmitting ? t("creating") : t("createGoal")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
