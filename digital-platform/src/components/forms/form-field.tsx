import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { Controller, ControllerProps, FieldPath, FieldValues, UseFormProps } from 'react-hook-form';
import { cn } from '@/lib/utils/cn';

interface FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> {
  name: TName;
}

const FormFieldContext = React.createContext<FormFieldContextValue | null>(null);

export function useFormField() {
  const context = React.useContext(FormFieldContext);
  if (!context) {
    throw new Error('useFormField should be used within <FormField>');
  }
  return context;
}

interface FormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> extends ControllerProps<TFieldValues, TName> {}

export function FormField<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>>({
  ...props
}: FormFieldProps<TFieldValues, TName>) {
  return (
    <Controller {...props}>
      {({ field, fieldState, formState }) => (
        <FormFieldContext.Provider value={{ name: props.name }}>
          {props.children({ field, fieldState, formState })}
        </FormFieldContext.Provider>
      )}
    </Controller>
  );
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
      className
    )}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

export { FormField, Label };