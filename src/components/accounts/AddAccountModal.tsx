import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Dialog, 
  DialogTitle, 
  DialogHeader,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AccountType, UpdateFrequency } from '@/types/account';
import { TypeSelection } from './wizard/TypeSelection';
import { ProviderSelection } from './wizard/ProviderSelection';
import { AccountDetailsForm } from './wizard/AccountDetailsForm';
import { ConfigurationForm } from './wizard/ConfigurationForm';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { accountService } from '@/services/accountService';

// Validation Schema
const accountSchema = z.object({
  type: z.nativeEnum(AccountType),
  provider: z.object({
    id: z.string(),
    name: z.string(),
    logoUrl: z.string().optional(),
  }).optional(),
  name: z.string().min(1, "Account name is required"),
  balance: z.coerce.number(),
  currency: z.string().default('EUR'),
  accountNumber: z.string().optional(),
  isAutoSync: z.boolean().default(false),
  updateFrequency: z.nativeEnum(UpdateFrequency).default(UpdateFrequency.MANUAL),
  visuals: z.object({
    color: z.string(),
    icon: z.string(),
  }),
});

type AccountFormData = z.infer<typeof accountSchema>;

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

enum WizardStep {
  TYPE_SELECTION = 0,
  PROVIDER_SELECTION = 1,
  DETAILS = 2,
  CONFIGURATION = 3,
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<WizardStep>(WizardStep.TYPE_SELECTION);
  
  const methods = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      currency: 'EUR',
      isAutoSync: false,
      updateFrequency: UpdateFrequency.MANUAL,
      visuals: {
        color: '#3B82F6', // Default blue
        icon: 'wallet',
      },
      balance: 0,
    },
    mode: 'onChange',
  });

  const { handleSubmit, setValue, watch, trigger } = methods;
  const selectedType = watch('type');

  const handleNext = async () => {
    let isValid = false;

    if (step === WizardStep.TYPE_SELECTION) {
      isValid = await trigger('type');
      if (isValid) {
        if (selectedType === AccountType.CASH || selectedType === AccountType.LOAN || selectedType === AccountType.GIFT_CARD) {
          setStep(WizardStep.DETAILS); // Skip provider
        } else {
          setStep(WizardStep.PROVIDER_SELECTION);
        }
      }
    } else if (step === WizardStep.PROVIDER_SELECTION) {
      // Provider is optional or can be custom, so essentially always valid to proceed
      // But we might want to ensure user made a choice or skipped.
      // For now, proceed.
       setStep(WizardStep.DETAILS);
    } else if (step === WizardStep.DETAILS) {
      isValid = await trigger(['name', 'balance', 'currency']);
      if (isValid) setStep(WizardStep.CONFIGURATION);
    }
  };

  const handleBack = () => {
    if (step === WizardStep.DETAILS) {
       if (selectedType === AccountType.CASH || selectedType === AccountType.LOAN || selectedType === AccountType.GIFT_CARD) {
          setStep(WizardStep.TYPE_SELECTION);
        } else {
          setStep(WizardStep.PROVIDER_SELECTION);
        }
    } else {
      setStep((prev) => Math.max(0, prev - 1));
    }
  };

  const onSubmit = async (data: AccountFormData) => {
    try {
      await accountService.createAccount(data);
      console.log("Account created successfully");
      onClose();
      methods.reset(); // Optional: reset form after successful creation
    } catch (error) {
      console.error("Failed to create account:", error);
      // TODO: Show error toast
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case WizardStep.TYPE_SELECTION: return "Select Account Type";
      case WizardStep.PROVIDER_SELECTION: return "Select Provider";
      case WizardStep.DETAILS: return "Account Details";
      case WizardStep.CONFIGURATION: return "Configuration";
      default: return "Add Account";
    }
  };

  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => !open && onClose()}
      className="sm:max-w-[600px] p-0 overflow-hidden gap-0"
    >
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <DialogHeader className="p-6 border-b">
                <DialogTitle>{getStepTitle()}</DialogTitle>
                <DialogDescription>
                  Step {step + 1} of {selectedType === AccountType.CASH ? 3 : 4}
                </DialogDescription>
              </DialogHeader>

              <div className="p-6 min-h-[300px]">
                {step === WizardStep.TYPE_SELECTION && (
                  <TypeSelection 
                    selectedType={watch('type')} 
                    onSelect={(type) => setValue('type', type, { shouldValidate: true })} 
                  />
                )}
                
                {step === WizardStep.PROVIDER_SELECTION && (
                  <ProviderSelection 
                    selectedProvider={watch('provider') || null}
                    onSelect={(provider) => {
                      setValue('provider', provider);
                      handleNext();
                    }}
                    onSkip={handleNext} 
                  />
                )}

                {step === WizardStep.DETAILS && (
                  <AccountDetailsForm accountType={selectedType} />
                )}

                {step === WizardStep.CONFIGURATION && (
                  <ConfigurationForm />
                )}
              </div>

              <DialogFooter className="p-6 border-t bg-muted/20">
                <div className="flex w-full justify-between">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleBack}
                    disabled={step === 0}
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" /> Back
                  </Button>

                  {step === WizardStep.CONFIGURATION ? (
                     <Button type="submit">
                       Create Account <Check className="ml-2 h-4 w-4" />
                     </Button>
                  ) : (
                    <Button 
                      type="button" 
                      onClick={handleNext}
                      disabled={step === WizardStep.TYPE_SELECTION && !watch('type')}
                    >
                      Next <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </DialogFooter>
            </form>
        </FormProvider>
    </Dialog>
  );
};
