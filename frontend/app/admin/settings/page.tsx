'use client';

import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorState } from '@/components/ui/ErrorState';
import {
  useAdminStoreSettings,
  useUpdateStoreSettings,
} from '@/hooks/useAdmin';
import { useChangePassword } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import type { StoreSettings, HeroSlide } from '@/types';

export default function AdminSettingsPage() {
  const { data: settings, isLoading, isError, error, refetch } = useAdminStoreSettings();
  const updateSettings = useUpdateStoreSettings();
  const changePassword = useChangePassword();
  const [form, setForm] = useState<StoreSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');
  const [uploadingSlide, setUploadingSlide] = useState<number | null>(null);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (settings && !form) {
      setForm(settings);
    }
  }, [settings, form]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const value =
      e.target.type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
    setForm((prev) =>
      prev ? { ...prev, [e.target.name]: value } : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSettingsError('');
    setSettingsSuccess('');
    try {
      await updateSettings.mutateAsync(form);
      setSettingsSuccess('Settings saved');
    } catch (err: any) {
      setSettingsError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    changePassword.mutate(
      {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      },
      {
        onSuccess: () => {
          setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        },
        onError: (err: any) => {
          setPasswordError(err.message || 'Failed to change password');
        },
      }
    );
  };

  const addSlide = () => {
    setForm((prev) => {
      if (!prev) return prev;
      const slides = [...(prev.heroSlides || [])];
      slides.push({
        image: { url: '', publicId: '' },
        title: '',
        subtitle: '',
        sortOrder: slides.length,
        isActive: true,
      });
      return { ...prev, heroSlides: slides };
    });
  };

  const removeSlide = (index: number) => {
    setForm((prev) => {
      if (!prev) return prev;
      const slides = prev.heroSlides.filter((_, i) => i !== index).map((s, i) => ({ ...s, sortOrder: i }));
      return { ...prev, heroSlides: slides };
    });
  };

  const updateSlide = (index: number, field: string, value: any) => {
    setForm((prev) => {
      if (!prev) return prev;
      const slides = prev.heroSlides.map((s, i) =>
        i === index ? { ...s, [field]: value } : s
      );
      return { ...prev, heroSlides: slides };
    });
  };

  const uploadSlideImage = async (index: number, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    setUploadingSlide(index);
    try {
      const res = await api<{ data: { url: string; publicId: string } }>('/store-settings/upload-hero-image', {
        method: 'POST',
        body: formData,
      });
      updateSlide(index, 'image', res.data);
    } catch (err: any) {
      setSettingsError(err.message || 'Failed to upload image');
    } finally {
      setUploadingSlide(null);
    }
  };

  const moveSlide = (index: number, direction: 'up' | 'down') => {
    setForm((prev) => {
      if (!prev) return prev;
      const slides = [...prev.heroSlides];
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= slides.length) return prev;
      [slides[index], slides[target]] = [slides[target], slides[index]];
      slides.forEach((s, i) => (s.sortOrder = i));
      return { ...prev, heroSlides: slides };
    });
  };

  if (isError) {
    return <ErrorState message={error?.message} onRetry={refetch} />;
  }

  if (isLoading || !form) return <Empty>Loading...</Empty>;

  return (
    <div>
      <Title>Store Settings</Title>
      {settingsError && <ErrorText>{settingsError}</ErrorText>}
      {settingsSuccess && <SuccessText>{settingsSuccess}</SuccessText>}
      <Form onSubmit={handleSubmit}>
        <Section>
          <SectionTitle>General</SectionTitle>
          <Row>
            <Field>
              <Label>Store Name</Label>
              <Input
                name="storeName"
                value={form.storeName}
                onChange={handleChange}
              />
            </Field>
            <Field>
              <Label>Currency</Label>
              <Input
                name="currency"
                value={form.currency}
                onChange={handleChange}
              />
            </Field>
          </Row>
          <Field>
            <Label>Description</Label>
            <Textarea
              name="description"
              value={form.description || ''}
              onChange={handleChange}
              rows={3}
            />
          </Field>
        </Section>

        <Section>
          <SectionTitle>Contact</SectionTitle>
          <Row>
            <Field>
              <Label>Email</Label>
              <Input
                name="contactEmail"
                type="email"
                value={form.contactEmail || ''}
                onChange={handleChange}
              />
            </Field>
            <Field>
              <Label>Phone</Label>
              <Input
                name="phoneNumber"
                value={form.phoneNumber || ''}
                onChange={handleChange}
              />
            </Field>
          </Row>
          <Field>
            <Label>Address</Label>
            <Textarea
              name="address"
              value={form.address || ''}
              onChange={handleChange}
              rows={2}
            />
          </Field>
        </Section>

        <Section>
          <SectionTitle>Features</SectionTitle>
          <CheckRow>
            <Checkbox
              name="deliveryEnabled"
              checked={form.deliveryEnabled}
              onChange={handleChange}
            />
            <Label>Delivery Enabled</Label>
          </CheckRow>
          <CheckRow>
            <Checkbox
              name="pickupEnabled"
              checked={form.pickupEnabled}
              onChange={handleChange}
            />
            <Label>Pickup Enabled</Label>
          </CheckRow>
          <CheckRow>
            <Checkbox
              name="cashOnDeliveryEnabled"
              checked={form.cashOnDeliveryEnabled}
              onChange={handleChange}
            />
            <Label>Cash on Delivery Enabled</Label>
          </CheckRow>
          <CheckRow>
            <Checkbox
              name="paystackEnabled"
              checked={form.paystackEnabled}
              onChange={handleChange}
            />
            <Label>Paystack Enabled</Label>
          </CheckRow>
        </Section>

        {form.pickupEnabled && (
          <Section>
            <SectionTitle>Pickup</SectionTitle>
            <Field>
              <Label>Pickup Location</Label>
              <Input
                name="pickupLocation"
                value={form.pickupLocation || ''}
                onChange={handleChange}
              />
            </Field>
            <Field>
              <Label>Pickup Instructions</Label>
              <Textarea
                name="pickupInstructions"
                value={form.pickupInstructions || ''}
                onChange={handleChange}
                rows={3}
              />
            </Field>
          </Section>
        )}

        <Section>
          <SectionTitle>Hero Slides</SectionTitle>
          <SlideHelp>
            Add up to 4 slides that will appear as a rotating banner on the homepage.
            Upload images at least 1920x600px for best results.
          </SlideHelp>
          {form.heroSlides.map((slide, i) => (
            <SlideCard key={i}>
              <SlideHeader>
                <SlideNumber>Slide {i + 1}</SlideNumber>
                <SlideActions>
                  <SmallButton type="button" onClick={() => moveSlide(i, 'up')} disabled={i === 0}>
                    &#8593;
                  </SmallButton>
                  <SmallButton type="button" onClick={() => moveSlide(i, 'down')} disabled={i === form.heroSlides.length - 1}>
                    &#8595;
                  </SmallButton>
                  <RemoveButton type="button" onClick={() => removeSlide(i)}>
                    Remove
                  </RemoveButton>
                </SlideActions>
              </SlideHeader>
              <SlideField>
                <Label>Image</Label>
                {slide.image.url ? (
                  <ImagePreviewWrap>
                    <ImagePreview src={slide.image.url} alt="" />
                    <ChangeImageButton type="button" onClick={() => document.getElementById(`slide-image-${i}`)?.click()}>
                      Change
                    </ChangeImageButton>
                  </ImagePreviewWrap>
                ) : (
                  <UploadButton type="button" onClick={() => document.getElementById(`slide-image-${i}`)?.click()}>
                    {uploadingSlide === i ? 'Uploading...' : 'Upload Image'}
                  </UploadButton>
                )}
                <HiddenInput
                  id={`slide-image-${i}`}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadSlideImage(i, file);
                  }}
                />
              </SlideField>
              <SlideField>
                <Label>Title</Label>
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide(i, 'title', e.target.value)}
                  placeholder="Slide title"
                />
              </SlideField>
              <SlideField>
                <Label>Subtitle</Label>
                <Input
                  value={slide.subtitle}
                  onChange={(e) => updateSlide(i, 'subtitle', e.target.value)}
                  placeholder="Slide subtitle"
                />
              </SlideField>
              <SlideField>
                <Label>Link (optional)</Label>
                <Input
                  value={slide.link || ''}
                  onChange={(e) => updateSlide(i, 'link', e.target.value)}
                  placeholder="/products"
                />
              </SlideField>
              <CheckRow>
                <Checkbox
                  checked={slide.isActive}
                  onChange={(e) => updateSlide(i, 'isActive', e.target.checked)}
                />
                <Label>Active</Label>
              </CheckRow>
            </SlideCard>
          ))}
          {form.heroSlides.length < 4 && (
            <AddSlideButton type="button" onClick={addSlide}>
              + Add Slide
            </AddSlideButton>
          )}
        </Section>

        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </Form>

      <PasswordSection>
        <SectionTitle>Change Password</SectionTitle>
        <PasswordForm onSubmit={handlePasswordSubmit}>
          {passwordError && <Error>{passwordError}</Error>}
          <Field>
            <Label>Current Password</Label>
            <Input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              required
            />
          </Field>
          <Field>
            <Label>New Password</Label>
            <Input
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              required
              minLength={8}
            />
          </Field>
          <Field>
            <Label>Confirm New Password</Label>
            <Input
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              required
            />
          </Field>
          <Button type="submit" disabled={changePassword.isPending}>
            {changePassword.isPending ? 'Changing...' : 'Change Password'}
          </Button>
        </PasswordForm>
      </PasswordSection>
    </div>
  );
}

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const Form = styled.form`
  max-width: 720px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[8]};
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
  padding-bottom: ${({ theme }) => theme.spacing[6]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const Textarea = styled.textarea`
  padding: ${({ theme }) => theme.spacing[3]};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  resize: vertical;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const CheckRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const Checkbox = styled.input.attrs({ type: 'checkbox' })`
  width: 18px;
  height: 18px;
`;

const PasswordSection = styled.div`
  max-width: 720px;
  margin-top: ${({ theme }) => theme.spacing[12]};
  padding-top: ${({ theme }) => theme.spacing[8]};
  border-top: 2px solid ${({ theme }) => theme.colors.border};
`;

const PasswordForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
  max-width: 400px;
`;

const Error = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const ErrorText = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const SuccessText = styled.p`
  color: ${({ theme }) => theme.colors.success};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SlideHelp = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const SlideCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => theme.spacing[4]};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const SlideHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SlideNumber = styled.span`
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const SlideActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const SmallButton = styled.button`
  background: ${({ theme }) => theme.colors.backgroundAlt};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[2]};
  cursor: pointer;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const RemoveButton = styled(SmallButton)`
  color: ${({ theme }) => theme.colors.error};
  border-color: ${({ theme }) => theme.colors.error};
`;

const SlideField = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[1]};
`;

const ImagePreviewWrap = styled.div`
  position: relative;
  width: 100%;
  height: 160px;
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
`;

const ImagePreview = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ChangeImageButton = styled.button`
  position: absolute;
  bottom: ${({ theme }) => theme.spacing[2]};
  right: ${({ theme }) => theme.spacing[2]};
  background: ${({ theme }) => theme.colors.overlay};
  color: ${({ theme }) => theme.colors.white};
  border: none;
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[3]};
  cursor: pointer;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const UploadButton = styled.button`
  width: 100%;
  height: 120px;
  border: 2px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  transition: border-color ${({ theme }) => theme.transitions.fast};

  @media (hover: hover) {
    &:hover {
      border-color: ${({ theme }) => theme.colors.primary};
    }
  }
`;

const HiddenInput = styled.input`
  display: none;
`;

const AddSlideButton = styled.button`
  width: 100%;
  padding: ${({ theme }) => theme.spacing[3]};
  border: 2px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  transition: border-color ${({ theme }) => theme.transitions.fast};

  @media (hover: hover) {
    &:hover {
      border-color: ${({ theme }) => theme.colors.primary};
    }
  }
`;
