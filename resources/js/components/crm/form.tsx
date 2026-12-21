import type { ReactNode } from 'react';
import { useId } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

/** A labelled form control with its validation error. `children` gets the id to bind to. */
export function Field({
    label,
    error,
    className,
    children,
}: {
    label: string;
    error?: string;
    className?: string;
    children: (id: string) => ReactNode;
}) {
    const id = useId();

    return (
        <div className={cn('grid gap-2', className)}>
            <Label htmlFor={id}>{label}</Label>
            {children(id)}
            <InputError message={error} />
        </div>
    );
}

const NONE = '__none__';

/** A Select over `{ value, label }` options that can also hold "nothing" (null). */
export function OptionSelect({
    id,
    value,
    onChange,
    options,
    placeholder = 'None',
    nullable = false,
    className,
    'aria-label': ariaLabel,
}: {
    id?: string;
    value: string | number | null;
    onChange: (value: string | null) => void;
    options: { value: string | number; label: string }[];
    placeholder?: string;
    nullable?: boolean;
    className?: string;
    'aria-label'?: string;
}) {
    return (
        <Select
            value={
                value === null ? (nullable ? NONE : undefined) : String(value)
            }
            onValueChange={(next) => onChange(next === NONE ? null : next)}
        >
            <SelectTrigger
                id={id}
                className={cn('w-full', className)}
                aria-label={ariaLabel}
            >
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {nullable && (
                    <SelectItem value={NONE}>{placeholder}</SelectItem>
                )}
                {options.map((option) => (
                    <SelectItem key={option.value} value={String(option.value)}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

/** The dialog chrome every create/edit form shares. */
export function FormDialog({
    trigger,
    title,
    description,
    open,
    onOpenChange,
    onSubmit,
    processing,
    submitLabel = 'Save',
    children,
}: {
    trigger: ReactNode;
    title: string;
    description?: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: () => void;
    processing: boolean;
    submitLabel?: string;
    children: ReactNode;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <form
                    className="grid gap-5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        onSubmit();
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                        {description && (
                            <DialogDescription>{description}</DialogDescription>
                        )}
                    </DialogHeader>
                    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            {submitLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
