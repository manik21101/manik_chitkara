import { useEffect, useState } from 'react';
import fetchClient, { getErrorMessage, resolveAssetUrl } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import FormField, { inputClass } from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const RecruiterCompanyPage = () => {
  const { showToast } = useToast();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    industry: '',
    location: '',
    website: '',
    description: ''
  });
  const [logoFile, setLogoFile] = useState(null);

  useEffect(() => {
    const fetchCompany = async () => {
      setLoading(true);
      try {
        const res = await fetchClient.get('/companies/my');
        const c = res.data.data.company;
        if (c) {
          setCompany(c);
          setForm({
            name: c.name || '',
            industry: c.industry || '',
            location: c.location || '',
            website: c.website || '',
            description: c.description || ''
          });
        }
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('industry', form.industry);
      formData.append('location', form.location);
      formData.append('website', form.website);
      formData.append('description', form.description);
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      let res;
      if (company?._id) {
        res = await fetchClient.put(`/companies/${company._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showToast('Company profile updated!', 'success');
      } else {
        res = await fetchClient.post('/companies', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showToast('Company registered and submitted for verification!', 'success');
      }
      setCompany(res.data.data.company);
      setLogoFile(null);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading company profile..." />;

  return (
    <div className="stack-6">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h1 className="fs-3 fw-bold text-dark">Company Profile</h1>
        {company && (
          <Badge status={company.verificationStatus}>
            Verification Status: {company.verificationStatus}
          </Badge>
        )}
      </div>

      {company?.verificationStatus === 'pending' && (
        <div className="p-4 rounded-3 bg-warning-subtle border border-warning-subtle small text-warning-emphasis">
          Your company profile is pending Admin verification. You can post jobs once approved.
        </div>
      )}
      {company?.verificationStatus === 'rejected' && (
        <div className="p-4 rounded-3 bg-danger-subtle border border-danger-subtle small text-danger-emphasis">
          Your company verification was rejected. {company.verificationRemarks}
        </div>
      )}

      <Card title={company ? 'Update Company Information' : 'Register Your Company'}>
        <form onSubmit={handleSubmit} className="stack-4 width-limit-2xl">
          <div className="d-flex align-items-center gap-4">
            {company?.logo ? (
              <img
                src={resolveAssetUrl(company.logo)}
                alt={company.name}
                className="width-16 height-16 rounded-3 object-cover border border-secondary-subtle"
              />
            ) : (
              <div className="width-16 height-16 rounded-3 bg-light d-flex align-items-center justify-content-center small text-secondary">
                No Logo
              </div>
            )}
            <FormField label="Company Logo (JPG, PNG, WEBP max 2MB)">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="d-block small text-secondary       "
              />
            </FormField>
          </div>

          <div className="layout-grid layout-grid-1 layout-grid-sm-2 gap-4">
            <FormField label="Company Name" required>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Industry" required>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
                placeholder="e.g. Software & Cloud Services"
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Headquarters / Location" required>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="e.g. Bengaluru, India"
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Website URL">
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                placeholder="https://company.com"
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label="Company Description" required>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe your company mission, products, and culture..."
              className={inputClass}
              required
            />
          </FormField>

          <Button type="submit" loading={saving}>
            {company ? 'Update Company Profile' : 'Register Company'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default RecruiterCompanyPage;
