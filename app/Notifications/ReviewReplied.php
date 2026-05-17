<?php

namespace App\Notifications;

use App\Models\Review;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReviewReplied extends Notification implements ShouldQueue
{
    use Queueable;

    protected Review $review;
    protected User $responder;

    public function __construct(Review $review, User $responder)
    {
        $this->review = $review;
        $this->responder = $responder;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @param  mixed  $notifiable
     * @return array
     */
    public function via($notifiable)
    {
        return ['database', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail($notifiable): MailMessage
    {
        $productName = $this->review->product?->name ?? 'produk Anda';

        return (new MailMessage)
            ->subject('Balasan untuk Ulasan Anda di Kala Karsa')
            ->greeting('Halo ' . ($notifiable->name ?? 'Pelangan'))
            ->line("Balasan telah diterbitkan untuk ulasan Anda pada: {$productName}.")
            ->line('Isi balasan:')
            ->line("\"{$this->review->reply}\"")
            ->action('Lihat Ulasan', url('/orders/' . ($this->review->orderItem?->order_id ?? ''))) 
            ->line('Terima kasih telah berbelanja di Kala Karsa!');
    }

    /**
     * Get the array representation for database storage.
     */
    public function toArray($notifiable): array
    {
        return [
            'review_id' => $this->review->id,
            'reply' => $this->review->reply,
            'product_id' => $this->review->product_id,
            'responder_id' => $this->responder->id,
            'message' => 'Balasan untuk ulasan Anda telah dipublikasikan oleh merchant.',
        ];
    }
}
