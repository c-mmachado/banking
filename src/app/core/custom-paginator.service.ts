import { MatPaginatorIntl } from '@angular/material';
import { TranslateService } from '@ngx-translate/core';

export class CustomPaginator extends MatPaginatorIntl {
    translate: TranslateService;

    firstPageLabel: 'First.. page';
    nextPageLabel = 'Next... page';
    previousPageLabel = 'Previous... page';
    lastPageLabel = 'Last... page';
    itemsPerPageLabel = 'Items... per page';

    getRangeLabel = function (page, pageSize, length) {
        const of = this.translate ? this.translate.instant('anms.paginator.of') : 'of';
        if (length === 0 || pageSize === 0) {
          return '0 of ' + length;
        }
        length = Math.max(length, 0);
        const startIndex = page * pageSize;
        // If the start index exceeds the list length, do not try and fix the end index to the end.
        const endIndex = startIndex < length ?
          Math.min(startIndex + pageSize, length) :
          startIndex + pageSize;
        return startIndex + 1 + ' - ' + endIndex + ' / ' + length;
    };

    injectTranslateService(translate: TranslateService) {
        this.translate = translate;
        this.translate.onLangChange.subscribe(() => {
          this.translateLabels();
        });
        this.translateLabels();
    }

    translateLabels() {
        this.itemsPerPageLabel = this.translate.instant('anms.paginator.items_per_page');
        this.nextPageLabel = this.translate.instant('anms,paginator.next_page');
        this.previousPageLabel = this.translate.instant('anms.paginator.previous_page');
    }
}
