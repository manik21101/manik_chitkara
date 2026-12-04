import { Modal as BootstrapModal } from 'react-bootstrap';

const Modal = ({ open, onClose, title, children, maxWidth = 'width-limit-lg' }) => (
  <BootstrapModal show={open} onHide={onClose} centered scrollable dialogClassName={maxWidth}>
    <BootstrapModal.Header closeButton>
      <BootstrapModal.Title>{title}</BootstrapModal.Title>
    </BootstrapModal.Header>
    <BootstrapModal.Body>{children}</BootstrapModal.Body>
  </BootstrapModal>
);

export default Modal;
