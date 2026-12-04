import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import fetchClient, { getErrorMessage, resolveAssetUrl } from '../../api/fetchClient';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';

const CompanyDetailPage = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [openJobs, setOpenJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCompany = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetchClient.get(`/companies/${id}`);
        setCompany(res.data.data.company);
        setOpenJobs(res.data.data.openJobs || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load company details.'));
      } finally {
        setLoading(false);
      }
    };
    loadCompany();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading company profile..." />;
  if (error) {
    return (
      <div className="page-container-narrow mx-auto px-3 py-4">
        <ErrorBanner message={error} />
      </div>
    );
  }
  if (!company) return null;

  return (
    <div className="page-container mx-auto px-3 px-sm-4 px-lg-4 py-4 stack-6">
      <div className="bg-white rounded-3 border border-secondary-subtle p-4 shadow-sm d-flex flex-wrap align-items-start gap-5">
        {company.logo ? (
          <img
            src={resolveAssetUrl(company.logo)}
            alt={company.name}
            className="width-16 height-16 rounded-3 object-cover border border-secondary-subtle"
          />
        ) : (
          <div className="width-16 height-16 rounded-3 hs-company-monogram fw-bold fs-3 d-flex align-items-center justify-content-center shadow-sm">
            {company.name.charAt(0)}
          </div>
        )}
        <div className="flex-grow-1 stack-2">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <h1 className="fs-3 fw-bold text-dark">{company.name}</h1>
            <Badge status={company.verificationStatus}>{company.verificationStatus}</Badge>
          </div>
          <p className="small text-secondary">
            {company.industry} • {company.location}
          </p>
          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="d-inline-block small text-primary hover-underline"
            >
              {company.website}
            </a>
          )}
          <p className="small text-secondary pt-2 whitespace-pre-line">{company.description}</p>
        </div>
      </div>

      <Card title={`Open Positions (${openJobs.length})`}>
        {openJobs.length === 0 ? (
          <p className="small text-secondary">No active job postings at the moment.</p>
        ) : (
          <div className="divide-y-border ">
            {openJobs.map((job) => (
              <div key={job._id} className="py-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="fw-semibold text-dark hover-text-primary"
                  >
                    {job.title}
                  </Link>
                  <p className="small text-secondary">
                    {job.location} • {job.jobType} • {job.experience}
                  </p>
                </div>
                <Link
                  to={`/jobs/${job._id}`}
                  className="small fw-semibold text-primary hover-underline"
                >
                  View &amp; Apply →
                </Link>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default CompanyDetailPage;
