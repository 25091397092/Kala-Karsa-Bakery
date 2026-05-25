<?php
class PreorderConfirmation extends Mailable {
    use Queueable, SerializesModels;

    public function __construct(public Preorder $preorder) {}

    public function envelope(): Envelope {
        return new Envelope(subject: 'Konfirmasi Preorder - ' . $this->preorder->product->name);
    }

    public function content(): Content {
        return new Content(view: 'emails.preorder-confirmation');
    }
}