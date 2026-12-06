import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('revoked_tokens')
export class RevokedToken {
  @PrimaryColumn({ type: 'varchar' })
  jti: string

  @Column({ name: 'expires_at', type: 'integer' })
  expiresAt: number
}